"use client"

import { EdgeLabelRenderer, useReactFlow } from "@xyflow/react"
import { useState, type KeyboardEvent } from "react"

import { cn } from "@/lib/utils"
import type { CanvasEdge, CanvasNode } from "@/types/canvas"

const HINT = "Add label"

const PILL_CLASSES =
  "rounded-full border border-surface-border bg-surface px-2 py-0.5 text-xs whitespace-pre"

interface EdgeLabelProps {
  edgeId: string
  label: string
  /** The middle of the edge's path, in flow coordinates. */
  x: number
  y: number
  isActive: boolean
  isEditing: boolean
  onEditingChange: (isEditing: boolean) => void
  onHoverChange: (isHovered: boolean) => void
}

/**
 * The pill on the middle of an edge: its label, the input that edits it, or a
 * hint while an unlabeled edge is hovered or selected.
 */
export function EdgeLabel({
  edgeId,
  label,
  x,
  y,
  isActive,
  isEditing,
  onEditingChange,
  onHoverChange,
}: EdgeLabelProps) {
  if (!isEditing && !label && !isActive) return null

  return (
    <EdgeLabelRenderer>
      {/* These classes stop React Flow from dragging, panning or zooming. */}
      <div
        className="nodrag nopan nowheel pointer-events-auto absolute cursor-pointer"
        style={{ transform: `translate(-50%, -50%) translate(${x}px, ${y}px)` }}
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        onDoubleClick={() => onEditingChange(true)}
      >
        {isEditing ? (
          <EdgeLabelInput
            edgeId={edgeId}
            label={label}
            onClose={() => onEditingChange(false)}
          />
        ) : (
          <div
            className={cn(
              PILL_CLASSES,
              label ? "text-copy-primary" : "text-copy-faint"
            )}
          >
            {label || HINT}
          </div>
        )}
      </div>
    </EdgeLabelRenderer>
  )
}

interface EdgeLabelInputProps {
  edgeId: string
  label: string
  onClose: () => void
}

/** Holds a draft of the label, which is shared only when editing ends. */
function EdgeLabelInput({ edgeId, label, onClose }: EdgeLabelInputProps) {
  const { updateEdgeData } = useReactFlow<CanvasNode, CanvasEdge>()
  const [initialLabel] = useState(label)
  const [draft, setDraft] = useState(label)

  function save() {
    // Left untouched, it must not undo an edit someone else made meanwhile.
    const next = draft.trim()
    if (next !== initialLabel) updateEdgeData(edgeId, { label: next })
    onClose()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    // Keys would otherwise bubble to the edge, where Escape deselects it.
    event.stopPropagation()
    // Enter also confirms text composed with an input method.
    if (event.nativeEvent.isComposing) return
    if (event.key === "Enter" || event.key === "Escape") save()
  }

  return (
    <div className={cn(PILL_CLASSES, "grid cursor-text text-copy-primary")}>
      {/* Hidden but still in the layout: it sizes the input. */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        {draft || HINT}
      </span>
      <input
        aria-label="Edge label"
        autoFocus
        size={1}
        value={draft}
        placeholder={HINT}
        className="col-start-1 row-start-1 w-full min-w-0 bg-transparent text-center outline-none placeholder:text-copy-faint"
        onChange={(event) => setDraft(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={save}
        onKeyDown={handleKeyDown}
      />
    </div>
  )
}
