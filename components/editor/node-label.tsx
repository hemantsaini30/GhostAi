"use client"

import { useReactFlow } from "@xyflow/react"
import { useState, type KeyboardEvent } from "react"

import { cn } from "@/lib/utils"
import type { CanvasNode } from "@/types/canvas"

const PLACEHOLDER = "Label"
// The line height of `text-sm`.
const LINE_HEIGHT = 20

// The text and the textarea share one grid cell, so they line up exactly.
const CELL_CLASSES = "col-start-1 row-start-1 min-w-0"

interface NodeLabelProps {
  nodeId: string
  label: string
  color?: string
  /** The room the shape has for text, in flow pixels. */
  width: number
  height: number
  isEditing: boolean
  onEditingChange: (isEditing: boolean) => void
}

/**
 * A node's centered label, cut off with an ellipsis where it would leave the
 * shape, and the textarea that edits it in place.
 */
export function NodeLabel({
  nodeId,
  label,
  color,
  width,
  height,
  isEditing,
  onEditingChange,
}: NodeLabelProps) {
  const { updateNodeData } = useReactFlow<CanvasNode>()

  // The shared label arrives a render after a keystroke, which would move the
  // caret if the textarea showed it directly. The draft follows it instead,
  // including edits made by other people.
  const [draft, setDraft] = useState(label)
  const [syncedLabel, setSyncedLabel] = useState(label)
  if (label !== syncedLabel) {
    setSyncedLabel(label)
    setDraft(label)
  }

  const text = isEditing ? draft : label
  const lines = Math.max(1, Math.floor(height / LINE_HEIGHT))

  function handleChange(value: string) {
    setDraft(value)
    updateNodeData(nodeId, { label: value })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Escape") onEditingChange(false)
  }

  return (
    <div
      className="relative grid grid-cols-1 whitespace-pre-wrap [overflow-wrap:anywhere]"
      style={{ color, width }}
    >
      <span
        className={cn(
          CELL_CLASSES,
          !text && "text-copy-muted",
          // Hidden but still in the layout: it sizes the textarea.
          "overflow-hidden",
          // `pre-wrap` would leave a gap before the ellipsis.
          isEditing ? "invisible" : "whitespace-pre-line"
        )}
        style={
          isEditing
            ? { maxHeight: lines * LINE_HEIGHT }
            : {
                display: "-webkit-box",
                WebkitBoxOrient: "vertical",
                WebkitLineClamp: lines,
              }
        }
      >
        {/* The zero-width space keeps the height of a trailing empty line. */}
        {text ? `${text}\u200B` : PLACEHOLDER}
      </span>
      {isEditing && (
        <textarea
          aria-label="Node label"
          autoFocus
          rows={1}
          value={draft}
          placeholder={PLACEHOLDER}
          // These classes stop React Flow from dragging, panning or zooming.
          className={cn(
            CELL_CLASSES,
            "nodrag nopan nowheel size-full resize-none overflow-y-auto bg-transparent [scrollbar-width:none] text-center outline-none placeholder:text-copy-muted"
          )}
          onChange={(event) => handleChange(event.target.value)}
          onFocus={(event) => event.target.select()}
          onBlur={() => onEditingChange(false)}
          onKeyDown={handleKeyDown}
        />
      )}
    </div>
  )
}
