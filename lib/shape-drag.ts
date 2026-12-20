import { NODE_SHAPES, type NodeShape } from "@/types/canvas"

/** Drag data type that marks a shape dragged from the shape panel. */
export const SHAPE_DRAG_TYPE = "application/x-ghostai-shape"

export interface ShapeDragPayload {
  shape: NodeShape
  width: number
  height: number
}

export const DEFAULT_SHAPE_SIZES: Record<
  NodeShape,
  { width: number; height: number }
> = {
  rectangle: { width: 160, height: 80 },
  diamond: { width: 140, height: 140 },
  circle: { width: 100, height: 100 },
  pill: { width: 160, height: 64 },
  cylinder: { width: 120, height: 120 },
  hexagon: { width: 160, height: 100 },
}

export function serializeShapePayload(shape: NodeShape): string {
  const payload: ShapeDragPayload = { shape, ...DEFAULT_SHAPE_SIZES[shape] }
  return JSON.stringify(payload)
}

function isSize(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
}

/** Returns `null` for anything that is not a complete shape payload. */
export function parseShapePayload(data: string): ShapeDragPayload | null {
  let value: unknown
  try {
    value = JSON.parse(data)
  } catch {
    return null
  }
  if (typeof value !== "object" || value === null) return null

  const { shape, width, height } = value as Record<string, unknown>
  const knownShape = NODE_SHAPES.find((candidate) => candidate === shape)
  if (!knownShape || !isSize(width) || !isSize(height)) return null

  return { shape: knownShape, width, height }
}
