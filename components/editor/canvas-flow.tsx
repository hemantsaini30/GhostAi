"use client"

import {
  useCanRedo,
  useCanUndo,
  useRedo,
  useRoom,
  useUndo,
  useUpdateMyPresence,
} from "@liveblocks/react/suspense"
import { useLiveblocksFlow } from "@liveblocks/react-flow"
import {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  ConnectionMode,
  MarkerType,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  getConnectedEdges,
  useEdges,
  useNodes,
  useNodesInitialized,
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
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent,
} from "react"

import {
  CanvasConnectionLine,
  CanvasEdgeView,
} from "@/components/editor/canvas-edge"
import { CanvasControls } from "@/components/editor/canvas-controls"
import {
  CanvasNodeView,
  ConnectModeContext,
} from "@/components/editor/canvas-node"
import { AiStatusBanner } from "@/components/editor/ai-status-banner"
import { LiveCursors } from "@/components/editor/live-cursors"
import { PresenceAvatars } from "@/components/editor/presence-avatars"
import { ShapePanel } from "@/components/editor/shape-panel"
import type { CanvasTemplate } from "@/components/editor/starter-templates"
import { useStarterTemplates } from "@/components/editor/starter-templates-context"
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal"
import { useSaveStatus } from "@/components/editor/save-status-context"
import { useCanvasAutosave } from "@/hooks/use-canvas-autosave"
import { useLoadSavedCanvas } from "@/hooks/use-load-saved-canvas"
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
export function CanvasFlow({ projectId }: { projectId: string }) {
  // The provider lets the drop handler outside <ReactFlow> convert positions.
  return (
    <ReactFlowProvider>
      <FlowSurface projectId={projectId} />
    </ReactFlowProvider>
  )
}

function FlowSurface({ projectId }: { projectId: string }) {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    })

  // An imported node to wait for before fitting the view.
  const pendingFitId = useRef<string | null>(null)
  const { onStatusChange, onSaveNowChange } = useSaveStatus()
  const [isLoaded, setIsLoaded] = useState(false)
  const current = useRef({ nodes, edges })
  useEffect(() => {
    current.current = { nodes, edges }
  })

  useLoadSavedCanvas({
    projectId,
    nodes,
    edges,
    onLoad: (canvas) => {
      // The fetch is slow; someone may have started drawing meanwhile.
      const { nodes: liveNodes, edges: liveEdges } = current.current
      if (liveNodes.length > 0 || liveEdges.length > 0) return

      onNodesChange(canvas.nodes.map((item) => ({ type: "add", item })))
      onEdgesChange(canvas.edges.map((item) => ({ type: "add", item })))
      pendingFitId.current = canvas.nodes[0]?.id ?? null
    },
    onSettled: () => setIsLoaded(true),
  })

  const { saveNow } = useCanvasAutosave({
    projectId,
    nodes,
    edges,
    enabled: isLoaded,
    onStatusChange,
  })
  useEffect(() => {
    onSaveNowChange(saveNow)
    return () => onSaveNowChange(null)
  }, [saveNow, onSaveNowChange])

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
  // Fitting is done by hand, once, and never through React Flow's `fitView`
  // prop, which can stay pending and fire when the first node is dropped.
  const [fitOnOpen] = useState(() => nodes.length > 0)
  const nodesInitialized = useNodesInitialized()
  const hasFitted = useRef(false)
  useEffect(() => {
    if (!fitOnOpen || !nodesInitialized || hasFitted.current) return
    hasFitted.current = true
    fitView()
  }, [fitOnOpen, nodesInitialized, fitView])

  const allNodes = useNodes<CanvasNode>()
  const allEdges = useEdges<CanvasEdge>()

  /** Deletes the selection through Liveblocks, so every client sees it. */
  function handleDeleteKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Delete" && event.key !== "Backspace") return

    const target = event.target
    if (
      target instanceof HTMLElement &&
      (target.isContentEditable || target.matches("input, textarea"))
    ) {
      return
    }

    const selectedNodes = allNodes.filter((node) => node.selected)
    const selectedEdges = allEdges.filter((edge) => edge.selected)
    if (selectedNodes.length === 0 && selectedEdges.length === 0) return

    event.preventDefault()
    // Edges left attached to a deleted node would point at nothing.
    const connected = getConnectedEdges(selectedNodes, allEdges)
    const edgesToDelete = [...new Set([...selectedEdges, ...connected])]
    onDelete({ nodes: selectedNodes, edges: edgesToDelete })
  }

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

  const updateMyPresence = useUpdateMyPresence()

  /** Shares the pointer's position, in canvas coordinates. */
  function broadcastCursor(
    event: MouseEvent | globalThis.MouseEvent | TouchEvent
  ) {
    // A touch drag reaches the drag handlers too, without a pointer position.
    if (!("clientX" in event)) return

    updateMyPresence({
      cursor: screenToFlowPosition(
        { x: event.clientX, y: event.clientY },
        // Cursors move freely, not on the node grid.
        { snapToGrid: false }
      ),
    })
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
    <div
      className="h-full outline-none"
      tabIndex={-1}
      onKeyDown={handleDeleteKey}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <ConnectModeContext value={isConnecting}>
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
          nodesConnectable
          deleteKeyCode={null}
          isValidConnection={({ source, target }) => source !== target}
          onDelete={onDelete}
          onMouseMove={broadcastCursor}
          onMouseLeave={() => updateMyPresence({ cursor: null })}
          // React Flow stops `mousemove` while something is being dragged.
          onNodeDrag={broadcastCursor}
          onSelectionDrag={broadcastCursor}
          connectionMode={ConnectionMode.Loose}
          colorMode="dark"
          style={FLOW_STYLE}
        >
          <Background
            variant={BackgroundVariant.Dots}
            color="var(--border-subtle)"
          />
          <LiveCursors />
          <AiStatusBanner />
          <Panel position="top-right">
            <PresenceAvatars />
          </Panel>
          <CanvasControls
            isStacked={toolbarLayout === "stacked"}
            canUndo={canUndo}
            canRedo={canRedo}
            onUndo={undo}
            onRedo={redo}
          />
          <ShapePanel
            position={
              toolbarLayout === "split" ? "bottom-right" : "bottom-center"
            }
            isConnecting={isConnecting}
            onToggleConnecting={() => setIsConnecting((value) => !value)}
          />
        </ReactFlow>
      </ConnectModeContext>
      <StarterTemplatesModal
        open={isTemplatesOpen}
        onOpenChange={setTemplatesOpen}
        onImport={importTemplate}
      />
    </div>
  )
}
