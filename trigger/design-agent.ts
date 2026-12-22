import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { Liveblocks } from "@liveblocks/node"
import { mutateFlow, type MutableFlow } from "@liveblocks/react-flow/node"
import { logger, task } from "@trigger.dev/sdk"
import { generateText, Output } from "ai"
import { z } from "zod"

import { DEFAULT_SHAPE_SIZES } from "../lib/shape-drag"
import {
  MIN_NODE_SIZE,
  NODE_COLORS,
  NODE_SHAPES,
  type CanvasEdge,
  type CanvasNode,
} from "../types/canvas"

export interface DesignAgentPayload {
  prompt: string
  roomId: string
}

const AI_USER_ID = "ghost-ai"
const AI_NAME = "Ghost AI"
const AI_COLOR = "#8b82ff"
/** Presence set through the REST API expires; it is refreshed before then. */
const PRESENCE_TTL_SECONDS = 30
/** Empty space kept between nodes. */
const NODE_GAP = 60
const MODEL = "gemini-3.5-flash-lite"

const COLOR_NAMES = NODE_COLORS.map(({ name }) => name) as [string, ...string[]]

const actionSchema = z.object({
  type: z.enum([
    "add_node",
    "move_node",
    "resize_node",
    "update_node",
    "delete_node",
    "add_edge",
    "delete_edge",
  ]),
  id: z
    .string()
    .describe(
      "Node id for node actions (a new short id for add_node); edge id for delete_edge and add_edge"
    ),
  label: z.string().optional().describe("Node text (add_node, update_node) or edge text (add_edge)"),
  shape: z.enum(NODE_SHAPES).optional(),
  color: z.enum(COLOR_NAMES).optional(),
  x: z.number().optional().describe("Top-left x (add_node, move_node)"),
  y: z.number().optional().describe("Top-left y (add_node, move_node)"),
  width: z.number().optional(),
  height: z.number().optional(),
  source: z.string().optional().describe("add_edge: source node id"),
  target: z.string().optional().describe("add_edge: target node id"),
})

const resultSchema = z.object({
  summary: z.string().describe("One short sentence describing the change"),
  actions: z.array(actionSchema),
})

type Action = z.infer<typeof actionSchema>

const SYSTEM_PROMPT = `You are Ghost AI, a system design assistant that edits a shared architecture diagram.
Return a list of actions that turn the current canvas into what the user asks for.

Actions: add_node, move_node, resize_node, update_node, delete_node, add_edge, delete_edge.

Rules:
- Shapes: rectangle (services, apps), cylinder (databases, storage), diamond (decisions, gateways), hexagon (workers, processing), pill (queues, events, users), circle (external actors, start/end).
- Colors (by name only): ${NODE_COLORS.map((c) => c.name).join(", ")}. Use one color per kind of component: Blue for services, Green for data stores, Orange for queues/messaging, Purple for APIs/gateways, Teal for infrastructure, Red for security or failure paths, Pink for clients, Neutral otherwise.
- Default sizes: ${NODE_SHAPES.map((s) => `${s} ${DEFAULT_SHAPE_SIZES[s].width}x${DEFAULT_SHAPE_SIZES[s].height}`).join(", ")}. Do not set width/height unless resizing.
- Layout: flow left to right or top to bottom in layers, aligned on a grid, with at least ${NODE_GAP}px of free space between nodes. Never overlap existing nodes. Coordinates are the node's top-left corner.
- Labels are short (1 to 3 words), Title Case.
- Reuse existing node ids when editing. Connect every new node with an edge to something. Edge labels are optional and short (protocol or data, e.g. "REST", "events").
- Only change what the user asked for. Keep existing content unless asked to remove it.`

function colorFill(name: string | undefined) {
  return (
    NODE_COLORS.find((color) => color.name === name)?.fill ?? NODE_COLORS[0].fill
  )
}

function overlaps(
  a: { x: number; y: number; width: number; height: number },
  b: { x: number; y: number; width: number; height: number }
) {
  return !(
    a.x + a.width + NODE_GAP <= b.x ||
    b.x + b.width + NODE_GAP <= a.x ||
    a.y + a.height + NODE_GAP <= b.y ||
    b.y + b.height + NODE_GAP <= a.y
  )
}

function boxOf(node: CanvasNode) {
  return {
    x: node.position.x,
    y: node.position.y,
    width: node.width ?? node.measured?.width ?? 160,
    height: node.height ?? node.measured?.height ?? 80,
  }
}

/** Moves a box down in steps until it clears every other node. */
function findFreeSpot(
  box: { x: number; y: number; width: number; height: number },
  others: CanvasNode[]
) {
  const spot = { ...box }
  for (let attempt = 0; attempt < 100; attempt++) {
    const hit = others.find((other) => overlaps(spot, boxOf(other)))
    if (!hit) break
    spot.y = boxOf(hit).y + boxOf(hit).height + NODE_GAP
  }
  return spot
}

function snap(value: number) {
  return Math.round(value / 20) * 20
}

function applyAction(
  flow: MutableFlow<CanvasNode, CanvasEdge>,
  action: Action
): boolean {
  switch (action.type) {
    case "add_node": {
      if (!action.label || flow.getNode(action.id)) return false
      const shape = action.shape ?? "rectangle"
      const defaults = DEFAULT_SHAPE_SIZES[shape]
      const width = Math.max(action.width ?? defaults.width, MIN_NODE_SIZE.width)
      const height = Math.max(action.height ?? defaults.height, MIN_NODE_SIZE.height)
      const spot = findFreeSpot(
        { x: snap(action.x ?? 0), y: snap(action.y ?? 0), width, height },
        [...flow.nodes]
      )
      flow.addNode({
        id: action.id,
        type: "canvasNode",
        position: { x: spot.x, y: spot.y },
        width,
        height,
        data: { label: action.label, shape, color: colorFill(action.color) },
      })
      return true
    }
    case "move_node": {
      const node = flow.getNode(action.id)
      if (!node || action.x === undefined || action.y === undefined) return false
      flow.updateNode(action.id, {
        position: { x: snap(action.x), y: snap(action.y) },
      })
      return true
    }
    case "resize_node": {
      if (!flow.getNode(action.id)) return false
      if (action.width === undefined && action.height === undefined) return false
      const node = flow.getNode(action.id)!
      flow.updateNode(action.id, {
        width: Math.max(action.width ?? node.width ?? 160, MIN_NODE_SIZE.width),
        height: Math.max(action.height ?? node.height ?? 80, MIN_NODE_SIZE.height),
      })
      return true
    }
    case "update_node": {
      if (!flow.getNode(action.id)) return false
      const data: Partial<CanvasNode["data"]> = {}
      if (action.label) data.label = action.label
      if (action.shape) data.shape = action.shape
      if (action.color) data.color = colorFill(action.color)
      if (Object.keys(data).length === 0) return false
      flow.updateNodeData(action.id, data)
      return true
    }
    case "delete_node": {
      if (!flow.getNode(action.id)) return false
      // Edges attached to the node go with it.
      flow.removeEdges(
        flow.edges
          .filter((e) => e.source === action.id || e.target === action.id)
          .map((e) => e.id)
      )
      flow.removeNode(action.id)
      return true
    }
    case "add_edge": {
      const { source, target } = action
      if (!source || !target || source === target) return false
      if (!flow.getNode(source) || !flow.getNode(target)) return false
      const id = `${source}-${target}`
      if (flow.getEdge(id)) return false
      flow.addEdge({
        id,
        type: "canvasEdge",
        source,
        target,
        markerEnd: { type: "arrowclosed" },
        data: action.label ? { label: action.label } : {},
      } as CanvasEdge)
      return true
    }
    case "delete_edge": {
      if (!flow.getEdge(action.id)) return false
      flow.removeEdge(action.id)
      return true
    }
  }
}

/** Reads the prompt, asks Gemini for canvas actions and applies them. */
export const designAgent = task({
  id: "design-agent",
  run: async (payload: DesignAgentPayload) => {
    const secret = process.env.LIVEBLOCKS_SECRET_KEY
    const apiKey = process.env.GOOGLE_AI_API_KEY
    if (!secret) throw new Error("LIVEBLOCKS_SECRET_KEY is not set")
    if (!apiKey) throw new Error("GOOGLE_AI_API_KEY is not set")

    const liveblocks = new Liveblocks({ secret })
    const { roomId, prompt } = payload

    /** Publishes status and presence together; never fails the task. */
    async function publish(
      status: string | null,
      thinking: boolean,
      cursor: { x: number; y: number } | null = null,
      ttl = PRESENCE_TTL_SECONDS
    ) {
      try {
        await liveblocks.setPresence(roomId, {
          userId: AI_USER_ID,
          data: { cursor, thinking, status },
          userInfo: { name: AI_NAME, avatar: "", color: AI_COLOR },
          ttl,
        })
      } catch (error) {
        logger.warn("Could not update AI presence", { error: String(error) })
      }
    }

    try {
      await publish("Ghost AI is reading the canvas…", true)

      let canvas: { nodes: readonly CanvasNode[]; edges: readonly CanvasEdge[] } = {
        nodes: [],
        edges: [],
      }
      await mutateFlow<CanvasNode, CanvasEdge>(
        { client: liveblocks, roomId },
        (flow) => {
          canvas = flow.toJSON()
        }
      )

      const context = JSON.stringify({
        nodes: canvas.nodes.map((node) => ({
          id: node.id,
          label: node.data.label,
          shape: node.data.shape,
          color: NODE_COLORS.find((c) => c.fill === node.data.color)?.name,
          x: Math.round(node.position.x),
          y: Math.round(node.position.y),
          width: node.width,
          height: node.height,
        })),
        edges: canvas.edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          label: edge.data?.label,
        })),
      })

      await publish("Ghost AI is designing…", true)

      const google = createGoogleGenerativeAI({ apiKey })
      const { output } = await generateText({
        model: google(MODEL),
        system: SYSTEM_PROMPT,
        prompt: `Current canvas:\n${context}\n\nUser request:\n${prompt}`,
        output: Output.object({ schema: resultSchema }),
      })

      await publish(`Ghost AI is applying ${output.actions.length} changes…`, true)

      let applied = 0
      let cursor: { x: number; y: number } | null = null
      let skipped = 0
      // One batch, so a collaborator can undo or see it as one change.
      await mutateFlow<CanvasNode, CanvasEdge>(
        { client: liveblocks, roomId },
        (flow) => {
          // Nodes first, so edges can refer to them; removals last.
          const rank = (a: Action) =>
            a.type === "add_node"
              ? 0
              : a.type === "add_edge"
                ? 2
                : a.type.startsWith("delete")
                  ? 3
                  : 1
          const edgeLast = [...output.actions].sort((a, b) => rank(a) - rank(b))
          for (const action of edgeLast) {
            try {
              if (applyAction(flow, action)) {
                applied++
                const node = flow.getNode(action.id)
                if (node) cursor = { x: node.position.x, y: node.position.y }
              } else skipped++
            } catch (error) {
              skipped++
              logger.warn("Skipped action", { action, error: String(error) })
            }
          }
        }
      )

      const message =
        applied === 0
          ? "Ghost AI made no changes."
          : `Ghost AI finished: ${output.summary}`
      logger.log("Design agent complete", { applied, skipped })
      await publish(message, false, cursor)
      // Let participants read the final message before the presence goes.
      await new Promise((resolve) => setTimeout(resolve, 3000))
      return { summary: output.summary, applied, skipped, roomId }
    } catch (error) {
      logger.error("Design agent failed", { error: String(error) })
      await publish("Ghost AI couldn't finish this design. Try again.", false)
      await new Promise((resolve) => setTimeout(resolve, 3000))
      throw error
    } finally {
      // Clear the AI participant: an empty presence that expires at once.
      await publish(null, false, null, 2)
    }
  },
})
