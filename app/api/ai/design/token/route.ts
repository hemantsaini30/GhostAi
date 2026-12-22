import { auth } from "@trigger.dev/sdk"

import { badRequest, notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { getClerkIdentity } from "@/lib/project-access"

export async function POST(request: Request) {
  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  const body: unknown = await request.json().catch(() => null)
  const { runId } = (body ?? {}) as Record<string, unknown>
  if (typeof runId !== "string" || !runId) {
    return badRequest("runId is required")
  }

  const taskRun = await prisma.taskRun.findUnique({ where: { runId } })
  if (!taskRun || taskRun.userId !== identity.userId) {
    return Response.json({ error: "Run not found" }, { status: 404 })
  }

  const token = await auth.createPublicToken({
    scopes: { read: { runs: [runId] } },
    expirationTime: "1h",
  })

  return Response.json({ token })
}
