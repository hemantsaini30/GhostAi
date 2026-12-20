import { Position } from "@xyflow/react"

export interface Box {
  x: number
  y: number
  width: number
  height: number
}

/** The middle of one side, which lies on the outline of every node shape. */
function getSidePoint({ x, y, width, height }: Box, side: Position) {
  switch (side) {
    case Position.Left:
      return { x, y: y + height / 2 }
    case Position.Right:
      return { x: x + width, y: y + height / 2 }
    case Position.Top:
      return { x: x + width / 2, y }
    case Position.Bottom:
      return { x: x + width / 2, y: y + height }
  }
}

/**
 * Where an edge from one box to another starts and ends, and which way. An end
 * made on a side handle, whose ID names the side, stays on that side. Any other
 * end takes whichever side faces the other box.
 */
export function getEdgeEnds(
  source: Box,
  target: Box,
  sourceHandle?: string | null,
  targetHandle?: string | null
) {
  const dx = target.x + target.width / 2 - (source.x + source.width / 2)
  const dy = target.y + target.height / 2 - (source.y + source.height / 2)
  // Weighted by size, so that wide boxes stacked on each other use top/bottom.
  const isHorizontal =
    Math.abs(dx) / (source.width + target.width) >
    Math.abs(dy) / (source.height + target.height)

  let sourcePosition: Position
  let targetPosition: Position
  if (isHorizontal) {
    sourcePosition = dx > 0 ? Position.Right : Position.Left
    targetPosition = dx > 0 ? Position.Left : Position.Right
  } else {
    sourcePosition = dy > 0 ? Position.Bottom : Position.Top
    targetPosition = dy > 0 ? Position.Top : Position.Bottom
  }

  const sides = Object.values(Position)
  sourcePosition =
    sides.find((side) => side === sourceHandle) ?? sourcePosition
  targetPosition =
    sides.find((side) => side === targetHandle) ?? targetPosition

  const start = getSidePoint(source, sourcePosition)
  const end = getSidePoint(target, targetPosition)

  return {
    sourceX: start.x,
    sourceY: start.y,
    sourcePosition,
    targetX: end.x,
    targetY: end.y,
    targetPosition,
  }
}
