import { notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"
import { specFilename } from "@/lib/spec-filename"

/** Spec metadata only; content comes from the download route. */
export async function GET(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]/specs">
) {
  const { projectId } = await context.params

  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  const project = await getAccessibleProject(projectId, identity)
  if (!project) return notFound()

  const specs = await prisma.projectSpec.findMany({
    where: { projectId },
    orderBy: { createdAt: "desc" },
    select: { id: true, createdAt: true },
  })

  const filename = specFilename(project.name)
  return Response.json({
    specs: specs.map((spec) => ({
      id: spec.id,
      filename,
      createdAt: spec.createdAt.toISOString(),
    })),
  })
}
