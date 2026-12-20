"use client"

import {
  useCanRedo,
  useCanUndo,
  useRedo,
  useRoom,
  useUndo,
} from "@liveblocks/react/suspense"
import { useLiveblocksFlow } from "@liveblocks/react-flow"
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  useStore,
  type Connection,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react"
import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react"

import {
  CanvasConnectionLine,
  CanvasEdgeView,
} from "@/components/editor/canvas-edge"
import { CanvasControls } from "@/components/editor/canvas-controls"
import { CanvasNodeView } from "@/components/editor/canvas-node"
import { ShapePanel } from "@/components/editor/shape-panel"
import type { CanvasTemplate } from "@/components/editor/starter-templates"
import { useStarterTemplates } from "@/components/editor/starter-templates-context"
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal"
import {
  useKeyboardShortcuts,
  ZOOM_ANIMATION,
} from "@/hooks/useKeyboardShortcuts"
import { parseShapePayload, SHAPE_DRAG_TYPE } from "@/lib/shape-drag"
import { NODE_COLORS, type CanvasEdge, type CanvasNode } from "@/types/canvas"

import "@xyflow/react/dist/style.css"

const FLOW_STYLE = {
  "--xy-background-color": "var(--bg-base)",
  "--xy-edge-stroke": "var(--edge-default)",
  "--xy-edge-stroke-selected": "var(--edge-default)",
  "--xy-connectionline-stroke": "var(--edge-default)",
} as CSSProperties

// Defined outside the component so React Flow gets a stable object.
const NODE_TYPES: NodeTypes = { canvasNode: CanvasNodeView }
const EDGE_TYPES: EdgeTypes = { canvasEdge: CanvasEdgeView }

// Stored on new edges, and applied to older ones that carry only their ends.
const EDGE_OPTIONS = {
  type: "canvasEdge" as const,
  markerEnd: { type: MarkerType.ArrowClosed, color: "var(--edge-default)" },
}

// The canvas widths, in pixels, that the bottom toolbars need to share a row:
// with the shape panel centered, and with it moved to the right.
const CENTERED_ROW_WIDTH = 730
const SINGLE_ROW_WIDTH = 520

/** The React Flow canvas. Its nodes and edges live in Liveblocks Storage. */
export function CanvasFlow() {
  // The provider lets the drop handler outside <ReactFlow> convert positions.
  return (
    <ReactFlowProvider>
      <FlowSurface />
    </ReactFlowProvider>
  )
}

function FlowSurface() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    })

  const flow = useReactFlow<CanvasNode, CanvasEdge>()
  const { screenToFlowPosition, fitView } = flow

  // Liveblocks history covers this user's own changes, not other people's.
  const undo = useUndo()
  const redo = useRedo()
  const canUndo = useCanUndo()
  const canRedo = useCanRedo()
  useKeyboardShortcuts({ flow, undo, redo })

  const createdCount = useRef(0)
  const toolbarLayout = useStore(({ width }) => {
    // Zero until the canvas is measured.
    if (!width || width >= CENTERED_ROW_WIDTH) return "centered"
    return width >= SINGLE_ROW_WIDTH ? "split" : "stacked"
  })
  // On an empty canvas `fitView` would stay pending and fire on the first drop,
  // zooming in and moving the new node away from the cursor.
  const [fitOnOpen] = useState(() => nodes.length > 0)

  const [isConnecting, setIsConnecting] = useState(false)

  useEffect(() => {
    if (!isConnecting) return

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsConnecting(false)
    }
    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [isConnecting])

  const {
    isOpen: isTemplatesOpen,
    onOpenChange: setTemplatesOpen,
    onReadyChange,
  } = useStarterTemplates()

  useEffect(() => {
    onReadyChange(true)
    return () => {
      onReadyChange(false)
      // Otherwise the modal would reopen with the next canvas.
      setTemplatesOpen(false)
    }
  }, [onReadyChange, setTemplatesOpen])

  const room = useRoom()
  // An imported node to wait for before fitting the view.
  const pendingFitId = useRef<string | null>(null)

  useEffect(() => {
    if (!nodes.some((node) => node.id === pendingFitId.current)) return

    pendingFitId.current = null
    fitView(ZOOM_ANIMATION)
  }, [nodes, fitView])

  /** Replaces the whole canvas with a copy of the template. */
  function importTemplate(template: CanvasTemplate) {
    // Fresh IDs, so that importing twice never reuses a removed node's state.
    const suffix = Date.now()
    const toId = (id: string) => `${id}-${suffix}`

    // One batch: collaborators see a single change, and one undo reverts it.
    room.batch(() => {
      // `onNodesChange` ignores removals, so deleting goes through `onDelete`.
      onDelete({ nodes, edges })
      onNodesChange(
        template.nodes.map((node) => ({
          type: "add",
          item: { ...node, id: toId(node.id) },
        }))
      )
      onEdgesChange(
        template.edges.map((edge) => ({
          type: "add",
          item: {
            ...EDGE_OPTIONS,
            ...edge,
            id: toId(edge.id),
            source: toId(edge.source),
            target: toId(edge.target),
          },
        }))
      )
    })

    pendingFitId.current = toId(template.nodes[0].id)
  }

  function handleConnect(connection: Connection) {
    // Connecting the same two handles again would replace the edge and its label.
    const exists = edges.some(
      (edge) =>
        edge.source === connection.source &&
        edge.target === connection.target &&
        (edge.sourceHandle ?? null) === connection.sourceHandle &&
        (edge.targetHandle ?? null) === connection.targetHandle
    )
    if (exists) return

    const edge = { ...connection, ...EDGE_OPTIONS }
    onConnect(edge)
  }

  function handleDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes(SHAPE_DRAG_TYPE)) return

    // Without this the browser does not allow the drop.
    event.preventDefault()
    event.dataTransfer.dropEffect = "copy"
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    const payload = parseShapePayload(
      event.dataTransfer.getData(SHAPE_DRAG_TYPE)
    )
    if (!payload) return
    event.preventDefault()

    const { shape, width, height } = payload
    createdCount.current += 1

    onNodesChange([
      {
        type: "add",
        item: {
          id: `${shape}-${Date.now()}-${createdCount.current}`,
          type: "canvasNode",
          position: screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
          }),
          width,
          height,
          data: { label: "", color: NODE_COLORS[0].fill, shape },
        },
      },
    ])
  }

  return (
    <div className="h-full" onDragOver={handleDragOver} onDrop={handleDrop}>
      <ReactFlow
        nodes={nodes}
        nodeTypes={NODE_TYPES}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={handleConnect}
        edgeTypes={EDGE_TYPES}
        defaultEdgeOptions={EDGE_OPTIONS}
        connectionLineComponent={CanvasConnectionLine}
        connectionLineType={ConnectionLineType.SmoothStep}
        nodesConnectable={isConnecting}
        isValidConnection={({ source, target }) => source !== target}
        onDelete={onDelete}
        connectionMode={ConnectionMode.Loose}
        colorMode="dark"
        style={FLOW_STYLE}
        fitView={fitOnOpen}
      >
        <Background
          variant={BackgroundVariant.Dots}
          color="var(--border-subtle)"
        />
        <CanvasControls
          isStacked={toolbarLayout === "stacked"}
          canUndo={canUndo}
          canRedo={canRedo}
          onUndo={undo}
          onRedo={redo}
        />
        <ShapePanel
          position={toolbarLayout === "split" ? "bottom-right" : "bottom-center"}
          isConnecting={isConnecting}
          onToggleConnecting={() => setIsConnecting((value) => !value)}
        />
      </ReactFlow>
      <StarterTemplatesModal
        open={isTemplatesOpen}
        onOpenChange={setTemplatesOpen}
        onImport={importTemplate}
      />
    </div>
  )
}
