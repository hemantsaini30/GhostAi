"use client"

import {
  BaseEdge,
  getSmoothStepPath,
  useInternalNode,
  type ConnectionLineComponentProps,
  type EdgeProps,
  type InternalNode,
} from "@xyflow/react"
import { useState } from "react"

import { EdgeLabel } from "@/components/editor/edge-label"
import { getEdgeEnds, type Box } from "@/lib/edge-geometry"
import type { CanvasEdge, CanvasNode } from "@/types/canvas"

// The width of the invisible path that catches the pointer.
const HIT_WIDTH = 24

function toBox(node: InternalNode): Box {
  return {
    ...node.internals.positionAbsolute,
    width: node.measured.width ?? 0,
    height: node.measured.height ?? 0,
  }
}

/** Right-angle routing, shared so the preview matches the finished edge. */
function getPath(ends: ReturnType<typeof getEdgeEnds>) {
  return getSmoothStepPath({ ...ends, borderRadius: 0 })
}

/**
 * A right-angle arrow with a label. It is dimmed until hovered or selected, and
 * double-clicking it edits the label.
 */
export function CanvasEdgeView({
  id,
  source,
  target,
  sourceHandleId,
  targetHandleId,
  data,
  selected,
  markerEnd,
}: EdgeProps<CanvasEdge>) {
  const sourceNode = useInternalNode(source)
  const targetNode = useInternalNode(target)
  const [isHovered, setIsHovered] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  if (!sourceNode || !targetNode) return null

  const [path, labelX, labelY] = getPath(
    getEdgeEnds(
      toBox(sourceNode),
      toBox(targetNode),
      sourceHandleId,
      targetHandleId
    )
  )
  const isActive = Boolean(selected) || isHovered || isEditing

  return (
    <>
      <g
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onDoubleClick={() => setIsEditing(true)}
      >
        <BaseEdge
          path={path}
          markerEnd={markerEnd}
          interactionWidth={HIT_WIDTH}
          // Opacity on the path dims its arrowhead with it.
          style={{
            strokeWidth: 1.5,
            strokeLinecap: "round",
            strokeLinejoin: "round",
            opacity: isActive ? 1 : 0.55,
            transition: "opacity 150ms",
          }}
        />
      </g>
      <EdgeLabel
        edgeId={id}
        label={data?.label ?? ""}
        x={labelX}
        y={labelY}
        isActive={isActive}
        isEditing={isEditing}
        onEditingChange={setIsEditing}
        onHoverChange={setIsHovered}
      />
    </>
  )
}

/** The arrow while it is being drawn, reshaped as the pointer moves. */
export function CanvasConnectionLine({
  fromNode,
  fromHandle,
  toNode,
  toHandle,
  toX,
  toY,
}: ConnectionLineComponentProps<CanvasNode>) {
  // Snaps to the shape under the pointer, otherwise follows the pointer.
  const isSnapped = toNode !== null && toNode.id !== fromNode.id
  const end = isSnapped
    ? toBox(toNode)
    : { x: toX, y: toY, width: 0, height: 0 }
  const [path] = getPath(
    getEdgeEnds(
      toBox(fromNode),
      end,
      fromHandle.id,
      isSnapped ? toHandle?.id : null
    )
  )

  return <path className="react-flow__connection-path" d={path} fill="none" />
}
