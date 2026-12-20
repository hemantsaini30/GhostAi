import type { NodeShape } from "@/types/canvas"
import { cn } from "@/lib/utils"

type CssShape = "rectangle" | "pill" | "circle"
type SvgShape = Exclude<NodeShape, CssShape>

const CSS_SHAPE_CLASSES: Record<CssShape, string> = {
  rectangle: "rounded-xl",
  pill: "rounded-full",
  circle: "rounded-full",
}

// Paths in a 100 x 100 box that is stretched to the node's size.
export const SVG_SHAPE_PATHS: Record<SvgShape, string[]> = {
  diamond: ["M50 0 L100 50 L50 100 L0 50 Z"],
  hexagon: ["M25 0 H75 L100 50 L75 100 H25 L0 50 Z"],
  cylinder: [
    "M0 12 A50 12 0 0 1 100 12 V88 A50 12 0 0 1 0 88 Z",
    // The front edge of the top face.
    "M0 12 A50 12 0 0 0 100 12",
  ],
}

export function isCssShape(shape: NodeShape): shape is CssShape {
  return shape in CSS_SHAPE_CLASSES
}

interface NodeShapeViewProps {
  shape: NodeShape
  fill: string
  selected?: boolean
}

/** The outline and fill of a node. Fills its parent, which sets the size. */
export function NodeShapeView({
  shape,
  fill,
  selected = false,
}: NodeShapeViewProps) {
  if (isCssShape(shape)) {
    return (
      <div
        className={cn(
          "absolute inset-0 border",
          CSS_SHAPE_CLASSES[shape],
          selected ? "border-copy-secondary" : "border-surface-border-subtle"
        )}
        style={{ backgroundColor: fill }}
      />
    )
  }

  return (
    <svg
      aria-hidden
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className={cn(
        "absolute inset-0 size-full overflow-visible",
        selected ? "stroke-copy-secondary" : "stroke-surface-border-subtle"
      )}
    >
      {SVG_SHAPE_PATHS[shape].map((path) => (
        <path
          key={path}
          d={path}
          fill={fill}
          // Keeps the border 1px wide however far the box is stretched.
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}
