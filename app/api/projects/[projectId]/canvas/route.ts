import { del, get, put } from "@vercel/blob"

import { badRequest, notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"

/** Resolves the project for a signed-in user with access, or an error response. */
async function authorize(projectId: string) {
  const identity = await getClerkIdentity()
  if (!identity) return { error: unauthorized() }

  const project = await getAccessibleProject(projectId, identity)
  if (!project) return { error: notFound() }

  return { project }
}

function isCanvasState(
  value: unknown
): value is { nodes: unknown[]; edges: unknown[] } {
  if (typeof value !== "object" || value === null) return false
  const { nodes, edges } = value as Record<string, unknown>
  return Array.isArray(nodes) && Array.isArray(edges)
}

export async function GET(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]/canvas">
) {
  const { projectId } = await context.params
  const { error } = await authorize(projectId)
  if (error) return error

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { canvasJsonPath: true },
  })
  if (!project?.canvasJsonPath) return Response.json({ canvas: null })

  const blob = await get(project.canvasJsonPath, {
    access: "private",
    useCache: false,
  })
  if (!blob || blob.statusCode !== 200) {
    return Response.json(
      { error: "Could not load the canvas" },
      { status: 502 }
    )
  }

  return Response.json({ canvas: await new Response(blob.stream).json() })
}

export async function PUT(
  request: Request,
  context: RouteContext<"/api/projects/[projectId]/canvas">
) {
  const { projectId } = await context.params
  const { error } = await authorize(projectId)
  if (error) return error

  const body: unknown = await request.json().catch(() => null)
  if (!isCanvasState(body)) {
    return badRequest("Expected a JSON object with nodes and edges arrays")
  }

  const previous = await prisma.project.findUnique({
    where: { id: projectId },
    select: { canvasJsonPath: true },
  })

  const blob = await put(
    `projects/${projectId}/canvas.json`,
    JSON.stringify({ nodes: body.nodes, edges: body.edges }),
    {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: true,
    }
  )

  await prisma.project.update({
    where: { id: projectId },
    data: { canvasJsonPath: blob.url },
  })

  // The old version is no longer referenced. Failing to remove it is harmless.
  if (previous?.canvasJsonPath) {
    await del(previous.canvasJsonPath).catch(() => {})
  }

  return Response.json({ url: blob.url })
}
