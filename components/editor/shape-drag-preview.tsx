"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

import { NodeShapeView } from "@/components/editor/node-shape"
import { DEFAULT_SHAPE_SIZES } from "@/lib/shape-drag"
import { NODE_COLORS, type NodeShape } from "@/types/canvas"

export interface ShapeDrag {
  shape: NodeShape
  /** The canvas zoom when the drag started. */
  zoom: number
  /** Where the cursor was when the drag started. */
  x: number
  y: number
}

/**
 * A ghost of the dragged shape that follows the cursor. Its top-left corner is
 * at the cursor and it is scaled by the canvas zoom, matching the dropped node.
 */
export function ShapeDragPreview({ shape, zoom, x, y }: ShapeDrag) {
  const [position, setPosition] = useState({ x, y })
  const { width, height } = DEFAULT_SHAPE_SIZES[shape]

  useEffect(() => {
    // The document gets `dragover` wherever the cursor is, unlike the canvas.
    function follow(event: DragEvent) {
      setPosition({ x: event.clientX, y: event.clientY })
    }

    document.addEventListener("dragover", follow)
    return () => document.removeEventListener("dragover", follow)
  }, [])

  // In the body because the shape panel is transformed, which would offset a
  // fixed child.
  return createPortal(
    <div
      data-testid="shape-drag-preview"
      className="pointer-events-none fixed z-50 opacity-60"
      style={{
        left: position.x,
        top: position.y,
        width: width * zoom,
        height: height * zoom,
      }}
    >
      <NodeShapeView shape={shape} fill={NODE_COLORS[0].fill} selected />
    </div>,
    document.body
  )
}
