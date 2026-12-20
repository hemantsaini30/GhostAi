import { prisma } from "@/lib/prisma"
import { checkOwner } from "@/lib/project-owner"

/** Removes a collaborator. Owner only. */
export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]/collaborators/[collaboratorId]">
) {
  const { projectId, collaboratorId } = await context.params
  const denied = await checkOwner(projectId)
  if (denied) return denied

  // Scoped to the project, so an owner cannot remove from another one.
  // Removing someone already gone is not an error.
  await prisma.projectCollaborator.deleteMany({
    where: { id: collaboratorId, projectId },
  })

  return new Response(null, { status: 204 })
}
