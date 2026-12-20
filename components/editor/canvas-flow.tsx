"use client"

import { useLiveblocksFlow } from "@liveblocks/react-flow"
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type NodeTypes,
} from "@xyflow/react"
import {
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
} from "react"

import { CanvasNodeView } from "@/components/editor/canvas-node"
import { ShapePanel } from "@/components/editor/shape-panel"
import { parseShapePayload, SHAPE_DRAG_TYPE } from "@/lib/shape-drag"
import { NODE_COLORS, type CanvasEdge, type CanvasNode } from "@/types/canvas"

import "@xyflow/react/dist/style.css"

const FLOW_STYLE = {
  "--xy-background-color": "var(--bg-base)",
} as CSSProperties

// Defined outside the component so React Flow gets a stable object.
const NODE_TYPES: NodeTypes = { canvasNode: CanvasNodeView }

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

  const { screenToFlowPosition } = useReactFlow<CanvasNode, CanvasEdge>()
  const createdCount = useRef(0)
  // On an empty canvas `fitView` would stay pending and fire on the first drop,
  // zooming in and moving the new node away from the cursor.
  const [fitOnOpen] = useState(() => nodes.length > 0)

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
        onConnect={onConnect}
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
        <MiniMap
          bgColor="var(--bg-surface)"
          maskColor="color-mix(in srgb, var(--bg-base) 70%, transparent)"
          nodeColor="var(--border-subtle)"
        />
        <ShapePanel />
      </ReactFlow>
    </div>
  )
}
