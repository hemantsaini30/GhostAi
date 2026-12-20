import { badRequest } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { checkOwner } from "@/lib/project-owner"
import { readProjectInput } from "@/lib/project-input"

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
