import { isCssShape, SVG_SHAPE_PATHS } from "@/components/editor/node-shape"
import type { CanvasTemplate } from "@/components/editor/starter-templates"
import { NODE_COLORS, type CanvasNode } from "@/types/canvas"

// Space around the diagram, in canvas units.
const PADDING = 24

/** A node's box on the canvas. Template nodes always carry their size. */
function toBox({ position, width = 0, height = 0 }: CanvasNode) {
  return { ...position, width, height }
}

/** The smallest box around all the nodes. */
function getBounds(nodes: CanvasNode[]) {
  const boxes = nodes.map(toBox)
  const left = Math.min(...boxes.map((box) => box.x)) - PADDING
  const top = Math.min(...boxes.map((box) => box.y)) - PADDING
  const right = Math.max(...boxes.map((box) => box.x + box.width)) + PADDING
  const bottom = Math.max(...boxes.map((box) => box.y + box.height)) + PADDING

  return { x: left, y: top, width: right - left, height: bottom - top }
}

function PreviewNode({ node }: { node: CanvasNode }) {
  const { x, y, width, height } = toBox(node)
  const { shape, color } = node.data
  const style = {
    fill: color,
    // The fills are close to the background, so the text color outlines them.
    stroke: NODE_COLORS.find(({ fill }) => fill === color)?.text,
  }

  if (isCssShape(shape)) {
    return (
      <rect
        x={x}
        y={y}
        width={width}
        height={height}
        // Circles and pills are fully rounded, as they are on the canvas.
        rx={shape === "rectangle" ? 12 : Math.min(width, height) / 2}
        style={style}
        vectorEffect="non-scaling-stroke"
      />
    )
  }

  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      overflow="visible"
    >
      {SVG_SHAPE_PATHS[shape].map((path) => (
        <path
          key={path}
          d={path}
          style={style}
          vectorEffect="non-scaling-stroke"
        />
      ))}
    </svg>
  )
}

/** A static drawing of a template, scaled to fit a fixed-height viewport. */
export function TemplatePreview({ template }: { template: CanvasTemplate }) {
  const { nodes, edges } = template
  const bounds = getBounds(nodes)
  const centers = new Map(
    nodes.map((node) => {
      const { x, y, width, height } = toBox(node)
      return [node.id, { x: x + width / 2, y: y + height / 2 }]
    })
  )

  return (
    <svg
      aria-hidden
      viewBox={`${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`}
      className="h-36 w-full rounded-xl bg-base"
    >
      {edges.map((edge) => {
        const source = centers.get(edge.source)
        const target = centers.get(edge.target)
        if (!source || !target) return null

        return (
          <line
            key={edge.id}
            x1={source.x}
            y1={source.y}
            x2={target.x}
            y2={target.y}
            className="stroke-copy-muted"
            vectorEffect="non-scaling-stroke"
          />
        )
      })}
      {/* After the edges, so that the nodes cover the line ends. */}
      {nodes.map((node) => (
        <PreviewNode key={node.id} node={node} />
      ))}
    </svg>
  )
}
