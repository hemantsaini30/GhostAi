import {
  badRequest,
  conflict,
  notFound,
  unauthorized,
} from "@/lib/api-responses"
import { getCollaborators } from "@/lib/collaborator-data"
import { normalizeEmail } from "@/lib/collaborators"
import { prisma } from "@/lib/prisma"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"
import { checkOwner } from "@/lib/project-owner"

/** Lists collaborators, for the owner and for collaborators. */
export async function GET(
  _request: Request,
  context: RouteContext<"/api/projects/[projectId]/collaborators">
) {
  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  const { projectId } = await context.params
  if (!(await getAccessibleProject(projectId, identity))) return notFound()

  return Response.json({ collaborators: await getCollaborators(projectId) })
}

/** Invites a collaborator by email. Owner only. */
export async function POST(
  request: Request,
  context: RouteContext<"/api/projects/[projectId]/collaborators">
) {
  const { projectId } = await context.params
  const denied = await checkOwner(projectId)
  if (denied) return denied

  const body: unknown = await request.json().catch(() => null)
  const email = normalizeEmail(
    typeof body === "object" && body !== null && "email" in body
      ? body.email
      : null
  )
  if (!email) return badRequest("Enter a valid email address")

  const identity = await getClerkIdentity()
  if (identity?.email?.toLowerCase() === email) {
    return badRequest("You already own this project")
  }

  // Skips the insert, rather than throwing, when the email is already there.
  const { count } = await prisma.projectCollaborator.createMany({
    data: { projectId, email },
    skipDuplicates: true,
  })
  if (count === 0) return conflict("That email has already been invited")

  return new Response(null, { status: 201 })
}
