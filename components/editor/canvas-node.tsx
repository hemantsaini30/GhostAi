"use client"

import type { NodeProps } from "@xyflow/react"

import { NODE_COLORS, type CanvasNode } from "@/types/canvas"

/** Draws every shape as a bordered rectangle for now. */
export function CanvasNodeView({ data }: NodeProps<CanvasNode>) {
  const textColor = NODE_COLORS.find(({ fill }) => fill === data.color)?.text

  return (
    <div
      className="flex size-full items-center justify-center rounded-xl border border-surface-border-subtle p-2 text-center text-sm"
      style={{ backgroundColor: data.color, color: textColor }}
    >
      {data.label}
    </div>
  )
}
