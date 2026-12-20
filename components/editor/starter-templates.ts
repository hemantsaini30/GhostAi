import { DEFAULT_SHAPE_SIZES } from "@/lib/shape-drag"
import {
  NODE_COLORS,
  type CanvasEdge,
  type CanvasNode,
  type NodeShape,
} from "@/types/canvas"

export interface CanvasTemplate {
  id: string
  name: string
  description: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
}

type ColorName = (typeof NODE_COLORS)[number]["name"]

/**
 * A node at its shape's default size. It is placed by its center, so that nodes
 * of different shapes line up and the edges between them stay straight.
 */
function node(
  id: string,
  label: string,
  shape: NodeShape,
  colorName: ColorName,
  centerX: number,
  centerY: number
): CanvasNode {
  const { width, height } = DEFAULT_SHAPE_SIZES[shape]
  const color =
    NODE_COLORS.find(({ name }) => name === colorName)?.fill ??
    NODE_COLORS[0].fill

  return {
    id,
    type: "canvasNode",
    position: { x: centerX - width / 2, y: centerY - height / 2 },
    width,
    height,
    data: { label, color, shape },
  }
}

function edge(source: string, target: string, label?: string): CanvasEdge {
  return {
    id: `${source}-${target}`,
    type: "canvasEdge",
    source,
    target,
    data: label ? { label } : {},
  }
}

export const CANVAS_TEMPLATES: CanvasTemplate[] = [
  {
    id: "microservices",
    name: "Microservices",
    description:
      "A client calls an API gateway that routes to independent services, each with its own database.",
    nodes: [
      node("client", "Client", "circle", "Neutral", 400, 0),
      node("gateway", "API Gateway", "hexagon", "Purple", 400, 160),
      node("auth", "Auth Service", "pill", "Blue", 140, 340),
      node("orders", "Order Service", "pill", "Blue", 400, 340),
      node("payments", "Payment Service", "pill", "Blue", 660, 340),
      node("auth-db", "Users DB", "cylinder", "Teal", 140, 520),
      node("orders-db", "Orders DB", "cylinder", "Teal", 400, 520),
      node("payments-db", "Payments DB", "cylinder", "Teal", 660, 520),
    ],
    edges: [
      edge("client", "gateway", "HTTPS"),
      edge("gateway", "auth"),
      edge("gateway", "orders"),
      edge("gateway", "payments"),
      edge("auth", "auth-db"),
      edge("orders", "orders-db"),
      edge("payments", "payments-db"),
    ],
  },
  {
    id: "ci-cd-pipeline",
    name: "CI/CD Pipeline",
    description:
      "From commit to production: build, test, quality gate, staging and a manual approval.",
    nodes: [
      node("commit", "Commit", "circle", "Neutral", 0, 0),
      node("build", "Build", "pill", "Blue", 240, 0),
      node("test", "Test", "pill", "Blue", 480, 0),
      node("quality", "Passed?", "diamond", "Orange", 720, 0),
      node("registry", "Artifact Registry", "cylinder", "Teal", 720, 240),
      node("staging", "Staging", "rectangle", "Purple", 480, 240),
      node("approval", "Approve?", "diamond", "Orange", 240, 240),
      node("production", "Production", "hexagon", "Green", 0, 240),
    ],
    edges: [
      edge("commit", "build"),
      edge("build", "test"),
      edge("test", "quality"),
      edge("quality", "registry", "Yes"),
      edge("registry", "staging", "Deploy"),
      edge("staging", "approval"),
      edge("approval", "production", "Yes"),
    ],
  },
  {
    id: "event-driven",
    name: "Event-Driven System",
    description:
      "Producers publish to an event bus, and consumers react to the events independently.",
    nodes: [
      node("web", "Web App", "rectangle", "Blue", 0, 80),
      node("mobile", "Mobile App", "rectangle", "Blue", 0, 240),
      node("bus", "Event Bus", "hexagon", "Orange", 300, 160),
      node("notifications", "Notifications", "pill", "Pink", 600, 0),
      node("analytics", "Analytics", "pill", "Purple", 600, 160),
      node("inventory", "Inventory", "pill", "Green", 600, 320),
      node("warehouse", "Warehouse", "cylinder", "Teal", 840, 160),
      node("stock-db", "Stock DB", "cylinder", "Teal", 840, 320),
    ],
    edges: [
      edge("web", "bus", "Publish"),
      edge("mobile", "bus", "Publish"),
      edge("bus", "notifications"),
      edge("bus", "analytics"),
      edge("bus", "inventory"),
      edge("analytics", "warehouse"),
      edge("inventory", "stock-db"),
    ],
  },
]
