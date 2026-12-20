"use client"

import { NodeToolbar, Position, useReactFlow } from "@xyflow/react"
import { Check } from "lucide-react"
import type { CSSProperties, KeyboardEvent } from "react"

import { cn } from "@/lib/utils"
import { NODE_COLORS, type CanvasNode, type NodeColor } from "@/types/canvas"

// In screen pixels, enough to clear the resize handles at any zoom.
const TOOLBAR_OFFSET = 12

interface NodeColorToolbarProps {
  nodeId: string
  color: NodeColor
  isVisible: boolean
}

/** Swatches above a selected node, one for each fill and text color pair. */
export function NodeColorToolbar({
  nodeId,
  color,
  isVisible,
}: NodeColorToolbarProps) {
  const { updateNodeData } = useReactFlow<CanvasNode>()

  // The toolbar is portalled out of the node, but React events still bubble to
  // it, where arrow keys would move the node.
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key.startsWith("Arrow")) event.stopPropagation()
  }

  return (
    <NodeToolbar
      isVisible={isVisible}
      position={Position.Top}
      offset={TOOLBAR_OFFSET}
      role="toolbar"
      aria-label="Node color"
      // These classes stop React Flow from dragging, panning or zooming.
      className="nodrag nopan nowheel flex gap-1.5 rounded-xl border border-surface-border bg-surface p-1.5"
      onClick={(event) => event.stopPropagation()}
      // Otherwise double-clicking a swatch would open the label editor.
      onDoubleClick={(event) => event.stopPropagation()}
      onKeyDown={handleKeyDown}
    >
      {NODE_COLORS.map(({ name, fill, text }) => {
        const isActive = fill === color

        return (
          <button
            key={fill}
            type="button"
            aria-label={name}
            aria-pressed={isActive}
            title={name}
            onClick={() => updateNodeData(nodeId, { color: fill })}
            className={cn(
              "flex size-6 cursor-pointer items-center justify-center rounded-full border transition-shadow hover:shadow-[0_0_6px_1px_var(--swatch-text)] focus-visible:shadow-[0_0_6px_1px_var(--swatch-text)] focus-visible:outline-none",
              isActive
                ? "border-(--swatch-text) outline-2 outline-offset-1 outline-(--swatch-text) focus-visible:outline-2"
                : "border-surface-border-subtle"
            )}
            style={
              { "--swatch-text": text, backgroundColor: fill } as CSSProperties
            }
          >
            {isActive ? (
              <Check aria-hidden className="size-3.5 text-(--swatch-text)" />
            ) : (
              <span
                aria-hidden
                className="size-2 rounded-full bg-(--swatch-text)"
              />
            )}
          </button>
        )
      })}
    </NodeToolbar>
  )
}
