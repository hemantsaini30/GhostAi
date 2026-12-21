"use client"

import { Handle, NodeResizer, Position, type NodeProps } from "@xyflow/react"
import { createContext, useContext, useState, type CSSProperties } from "react"

import { NodeColorToolbar } from "@/components/editor/node-color-toolbar"
import { NodeLabel } from "@/components/editor/node-label"
import { NodeShapeView } from "@/components/editor/node-shape"
import {
  MIN_NODE_SIZE,
  NODE_COLORS,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas"

// Inline styles, because React Flow's stylesheet outranks utility classes.
const RESIZE_LINE_STYLE: CSSProperties = {
  borderColor: "var(--border-subtle)",
}

const RESIZE_HANDLE_STYLE: CSSProperties = {
  width: 7,
  height: 7,
  borderRadius: 2,
  borderColor: "var(--text-muted)",
  backgroundColor: "var(--bg-elevated)",
}

// The share of each shape's box that text can use without crossing its outline.
const LABEL_AREAS: Record<NodeShape, { width: number; height: number }> = {
  rectangle: { width: 1, height: 1 },
  diamond: { width: 0.55, height: 0.55 },
  circle: { width: 0.75, height: 0.7 },
  pill: { width: 0.8, height: 1 },
  cylinder: { width: 1, height: 0.7 },
  hexagon: { width: 0.7, height: 1 },
}

// One on each side. The ID is the side, which is how an edge remembers it.
const SIDES = [Position.Top, Position.Right, Position.Bottom, Position.Left]

// Above the whole-shape handle and the resize lines.
const SIDE_HANDLE_STYLE: CSSProperties = {
  width: 8,
  height: 8,
  border: "1px solid var(--bg-base)",
  backgroundColor: "var(--edge-default)",
  zIndex: 1,
}

// In connect mode the whole shape starts and receives arrows. The handle stays
// mounted otherwise, because stored edges may refer to it.
const CONNECT_HANDLE_STYLE: CSSProperties = {
  inset: 0,
  width: "100%",
  height: "100%",
  transform: "none",
  borderRadius: 0,
  opacity: 0,
}

/** Whether the connect tool is on, which makes the whole shape a handle. */
export const ConnectModeContext = createContext(false)

/** A canvas node: its shape and label, plus resize handles and colors. */
export function CanvasNodeView({
  id,
  data,
  selected,
  width = MIN_NODE_SIZE.width,
  height = MIN_NODE_SIZE.height,
  isConnectable,
}: NodeProps<CanvasNode>) {
  const textColor = NODE_COLORS.find(({ fill }) => fill === data.color)?.text

  const isConnecting = useContext(ConnectModeContext)
  const area = LABEL_AREAS[data.shape]
  const [isEditing, setIsEditing] = useState(false)

  return (
    <div
      className="group relative flex size-full items-center justify-center text-center text-sm"
      // Shows the full label when the visible one is cut off.
      title={data.label || undefined}
      // On the whole shape, since the text itself is a small target.
      onDoubleClick={() => setIsEditing(true)}
    >
      <NodeShapeView shape={data.shape} fill={data.color} selected={selected} />
      {/* A cylinder's top face pushes its visual center down. */}
      <div className={data.shape === "cylinder" ? "mt-[12%]" : undefined}>
        <NodeLabel
          nodeId={id}
          label={data.label}
          color={textColor}
          width={width * area.width - 16}
          height={height * area.height - 8}
          isEditing={isEditing}
          onEditingChange={setIsEditing}
        />
      </div>
      {/* Before the body handle, so that they win when both are in reach. */}
      {SIDES.map((side) => (
        <Handle
          key={side}
          id={side}
          type="source"
          position={side}
          className="opacity-0 transition-opacity group-hover:opacity-100"
          style={SIDE_HANDLE_STYLE}
        />
      ))}
      <Handle
        id="body"
        type="source"
        position={Position.Top}
        isConnectable={isConnectable && isConnecting}
        style={CONNECT_HANDLE_STYLE}
      />
      <NodeResizer
        isVisible={selected}
        minWidth={MIN_NODE_SIZE.width}
        minHeight={MIN_NODE_SIZE.height}
        lineStyle={RESIZE_LINE_STYLE}
        handleStyle={RESIZE_HANDLE_STYLE}
      />
      <NodeColorToolbar
        nodeId={id}
        color={data.color}
        isVisible={Boolean(selected)}
      />
    </div>
  )
}
