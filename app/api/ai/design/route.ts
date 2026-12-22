import { auth, tasks } from "@trigger.dev/sdk"

import { badRequest, notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"
import type { designAgent } from "@/trigger/design-agent"

const MAX_PROMPT_LENGTH = 4000

export async function POST(request: Request) {
  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  const body: unknown = await request.json().catch(() => null)
  const { prompt, roomId, projectId } = (body ?? {}) as Record<string, unknown>

  if (typeof prompt !== "string" || !prompt.trim()) {
    return badRequest("prompt is required")
  }
  if (prompt.length > MAX_PROMPT_LENGTH) {
    return badRequest(`prompt must be at most ${MAX_PROMPT_LENGTH} characters`)
  }
  if (typeof roomId !== "string" || typeof projectId !== "string") {
    return badRequest("roomId and projectId are required")
  }
  // A project ID is also its Liveblocks room ID.
  if (roomId !== projectId) {
    return badRequest("roomId does not match projectId")
  }

  const project = await getAccessibleProject(projectId, identity)
  if (!project) return notFound()

  const handle = await tasks.trigger<typeof designAgent>("design-agent", {
    prompt: prompt.trim(),
    roomId,
  })

  await prisma.taskRun.create({
    data: { runId: handle.id, projectId, userId: identity.userId },
  })

  const publicToken = await auth.createPublicToken({
    scopes: { read: { runs: [handle.id] } },
    expirationTime: "1h",
  })

  return Response.json({ runId: handle.id, publicToken })
}
