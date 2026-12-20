import type { Edge, Node } from "@xyflow/react"

/** Node fill and text color pairs (`context/ui-context.md`). */
export const NODE_COLORS = [
  { name: "Neutral", fill: "#1F1F1F", text: "#EDEDED" }, // Default
  { name: "Blue", fill: "#10233D", text: "#52A8FF" },
  { name: "Purple", fill: "#2E1938", text: "#BF7AF0" },
  { name: "Orange", fill: "#331B00", text: "#FF990A" },
  { name: "Red", fill: "#3C1618", text: "#FF6166" },
  { name: "Pink", fill: "#3A1726", text: "#F75F8F" },
  { name: "Green", fill: "#0F2E18", text: "#62C073" },
  { name: "Teal", fill: "#062822", text: "#0AC7B4" },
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

/** Resizing stops here, which still leaves room for a line of label. */
export const MIN_NODE_SIZE = { width: 80, height: 48 } as const

// React Flow requires node data to be a record.
export interface CanvasNodeData extends Record<string, unknown> {
  label: string
  color: NodeColor
  shape: NodeShape
}

export type CanvasNode = Node<CanvasNodeData, "canvasNode">

export interface CanvasEdgeData extends Record<string, unknown> {
  label?: string
}

export type CanvasEdge = Edge<CanvasEdgeData, "canvasEdge">
