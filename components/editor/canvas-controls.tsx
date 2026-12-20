"use client"

import { Panel, useReactFlow } from "@xyflow/react"
import {
  Maximize,
  Minus,
  Plus,
  Redo2,
  Undo2,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { ZOOM_ANIMATION } from "@/hooks/useKeyboardShortcuts"
import { cn } from "@/lib/utils"

interface CanvasControlsProps {
  /** Raises the bar over the shape panel when they cannot share a row. */
  isStacked: boolean
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
}

/** Floating bar with the zoom and history controls. */
export function CanvasControls({
  isStacked,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}: CanvasControlsProps) {
  const { zoomIn, zoomOut, fitView, getNodes } = useReactFlow()

  function handleFitView() {
    // On an empty canvas the fit would stay pending and move the first node.
    if (getNodes().length > 0) fitView(ZOOM_ANIMATION)
  }

  return (
    <Panel position="bottom-left" className={cn(isStacked && "mb-18!")}>
      <div
        role="toolbar"
        aria-label="Canvas controls"
        className="flex gap-1 rounded-full border border-surface-border bg-surface p-1.5"
      >
        <ControlButton
          icon={Minus}
          label="Zoom out"
          onClick={() => zoomOut(ZOOM_ANIMATION)}
        />
        <ControlButton
          icon={Maximize}
          label="Fit view"
          onClick={handleFitView}
        />
        <ControlButton
          icon={Plus}
          label="Zoom in"
          onClick={() => zoomIn(ZOOM_ANIMATION)}
        />
        <div className="mx-1 w-px self-stretch bg-surface-border" />
        <ControlButton
          icon={Undo2}
          label="Undo"
          disabled={!canUndo}
          onClick={onUndo}
        />
        <ControlButton
          icon={Redo2}
          label="Redo"
          disabled={!canRedo}
          onClick={onRedo}
        />
      </div>
    </Panel>
  )
}

interface ControlButtonProps {
  icon: LucideIcon
  label: string
  disabled?: boolean
  onClick: () => void
}

function ControlButton({
  icon: Icon,
  label,
  disabled,
  onClick,
}: ControlButtonProps) {
  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-full"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon className="size-5" />
    </Button>
  )
}
