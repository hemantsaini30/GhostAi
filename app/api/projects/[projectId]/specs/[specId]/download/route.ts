import { get } from "@vercel/blob"

import { notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"
import { specFilename } from "@/lib/spec-filename"

export async function GET(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]/specs/[specId]/download">
) {
  const { projectId, specId } = await context.params

  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  // No access and missing project look the same, so IDs are not revealed.
  const project = await getAccessibleProject(projectId, identity)
  if (!project) return notFound()

  // Scoping by projectId means a spec from another project is "not found".
  const spec = await prisma.projectSpec.findFirst({
    where: { id: specId, projectId },
    select: { filePath: true },
  })
  if (!spec) {
    return Response.json({ error: "Spec not found" }, { status: 404 })
  }

  const blob = await get(spec.filePath, { access: "private", useCache: false })
  if (!blob || blob.statusCode !== 200) {
    return Response.json({ error: "Could not load the spec" }, { status: 502 })
  }

  const filename = specFilename(project.name)

  return new Response(blob.stream, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  })
}
