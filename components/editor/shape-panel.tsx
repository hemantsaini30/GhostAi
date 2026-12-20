"use client"

import { Panel } from "@xyflow/react"
import {
  Circle,
  Cylinder,
  Diamond,
  Hexagon,
  Pill,
  RectangleHorizontal,
  type LucideIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { serializeShapePayload, SHAPE_DRAG_TYPE } from "@/lib/shape-drag"
import { NODE_SHAPES, type NodeShape } from "@/types/canvas"

const SHAPE_ICONS: Record<NodeShape, LucideIcon> = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
}

/** Floating toolbar whose shapes are dragged onto the canvas. */
export function ShapePanel() {
  return (
    <Panel position="bottom-center">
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
              }}
            >
              <Icon className="size-5" />
            </Button>
          )
        })}
      </div>
    </Panel>
  )
}
