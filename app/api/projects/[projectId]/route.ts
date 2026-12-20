import { auth } from "@clerk/nextjs/server"

import {
  badRequest,
  forbidden,
  notFound,
  unauthorized,
} from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { readProjectInput } from "@/lib/project-input"

/** Returns an error response unless the signed-in user owns the project. */
async function checkOwner(projectId: string) {
  const { userId } = await auth()
  if (!userId) return unauthorized()

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  })
  if (!project) return notFound()

  return project.ownerId === userId ? null : forbidden()
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/projects/[projectId]">
) {
  const { projectId } = await context.params
  const denied = await checkOwner(projectId)
  if (denied) return denied

  const name = (await readProjectInput(request))?.name
  if (!name) return badRequest("Expected a JSON object with a non-empty name")

  const project = await prisma.project.update({
    where: { id: projectId },
    data: { name },
  })

  return Response.json({ project })
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]">
) {
  const { projectId } = await context.params
  const denied = await checkOwner(projectId)
  if (denied) return denied

  await prisma.project.delete({ where: { id: projectId } })

  return new Response(null, { status: 204 })
}
