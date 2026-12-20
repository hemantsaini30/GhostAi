import type { Edge, Node } from "@xyflow/react"

/** Node fill and text color pairs (`context/ui-context.md`). */
export const NODE_COLORS = [
  { fill: "#1F1F1F", text: "#EDEDED" }, // Neutral dark (default)
  { fill: "#10233D", text: "#52A8FF" }, // Blue
  { fill: "#2E1938", text: "#BF7AF0" }, // Purple
  { fill: "#331B00", text: "#FF990A" }, // Orange
  { fill: "#3C1618", text: "#FF6166" }, // Red
  { fill: "#3A1726", text: "#F75F8F" }, // Pink
  { fill: "#0F2E18", text: "#62C073" }, // Green
  { fill: "#062822", text: "#0AC7B4" }, // Teal
] as const

export const NODE_SHAPES = [
  "rectangle",
  "diamond",
  "circle",
  "pill",
  "cylinder",
  "hexagon",
] as const

/** A node is colored by its fill; the text color is looked up from the pair. */
export type NodeColor = (typeof NODE_COLORS)[number]["fill"]

export type NodeShape = (typeof NODE_SHAPES)[number]

// React Flow requires node data to be a record.
export interface CanvasNodeData extends Record<string, unknown> {
  label: string
  color: NodeColor
  shape: NodeShape
}

export type CanvasNode = Node<CanvasNodeData, "canvasNode">

export type CanvasEdge = Edge<Record<string, unknown>, "canvasEdge">
