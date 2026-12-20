"use client"

import { Panel, useReactFlow, type PanelPosition } from "@xyflow/react"
import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  Spline,
  type LucideIcon,
} from "lucide-react"
import { useEffect, useRef, useState } from "react"

import {
  ShapeDragPreview,
  type ShapeDrag,
} from "@/components/editor/shape-drag-preview"
import { Button } from "@/components/ui/button"
import { serializeShapePayload, SHAPE_DRAG_TYPE } from "@/lib/shape-drag"
import { cn } from "@/lib/utils"
import { NODE_SHAPES, type NodeShape } from "@/types/canvas"

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
}

interface ShapePanelProps {
  position: PanelPosition
  isConnecting: boolean
  onToggleConnecting: () => void
}

/**
 * Floating toolbar whose shapes are dragged onto the canvas, with a toggle for
 * drawing arrows between them.
 */
export function ShapePanel({
  position,
  isConnecting,
  onToggleConnecting,
}: ShapePanelProps) {
  const { getZoom } = useReactFlow()
  const [drag, setDrag] = useState<ShapeDrag | null>(null)
  const blankImage = useRef<HTMLImageElement>(null)

  // Loaded ahead of the drag, because `setDragImage` needs a ready image.
  useEffect(() => {
    const image = new Image()
    image.src =
      "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"
    blankImage.current = image
  }, [])

  return (
    <Panel position={position}>
      <div
        role="toolbar"
        aria-label="Shapes"
        className="flex gap-1 rounded-full border border-surface-border bg-surface p-1.5"
      >
        {NODE_SHAPES.map((shape) => {
          const Icon = SHAPE_ICONS[shape]

          return (
            <Button
              key={shape}
              variant="ghost"
              size="icon"
              className="cursor-grab rounded-full active:cursor-grabbing"
              aria-label={shape}
              title={`Drag to add a ${shape}`}
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  SHAPE_DRAG_TYPE,
                  serializeShapePayload(shape)
                )
                event.dataTransfer.effectAllowed = "copy"
                // Hides the browser's image of the button.
                if (blankImage.current) {
                  event.dataTransfer.setDragImage(blankImage.current, 0, 0)
                }
                setDrag({
                  shape,
                  zoom: getZoom(),
                  x: event.clientX,
                  y: event.clientY,
                })
              }}
              // Fires after a drop and after a cancelled drag alike.
              onDragEnd={() => setDrag(null)}
            >
              <Icon className="size-5" />
            </Button>
          )
        })}
        <div className="mx-1 w-px self-stretch bg-surface-border" />
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            "rounded-full",
            isConnecting && "bg-accent-dim text-brand hover:text-brand"
          )}
          aria-label="Connect shapes"
          aria-pressed={isConnecting}
          title="Connect shapes: drag from one shape to another"
          onClick={onToggleConnecting}
        >
          <Spline className="size-5" />
        </Button>
      </div>
      {drag && <ShapeDragPreview {...drag} />}
    </Panel>
  )
}
