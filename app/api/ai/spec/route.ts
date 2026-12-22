import { tasks } from "@trigger.dev/sdk"
import { z } from "zod"

import { badRequest, notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"
import type { generateSpec } from "@/trigger/generate-spec"
import { specInputSchema } from "@/types/tasks"

const requestSchema = specInputSchema.extend({ roomId: z.string().min(1) })

export async function POST(request: Request) {
  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  const body: unknown = await request.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) return badRequest("Invalid request body")
  const { roomId, chatHistory, nodes, edges } = parsed.data

  // A project ID is also its room ID, so access comes from the room.
  const project = await getAccessibleProject(roomId, identity)
  if (!project) return notFound()

  const handle = await tasks.trigger<typeof generateSpec>("generate-spec", {
    projectId: project.id,
    roomId,
    chatHistory,
    nodes,
    edges,
  })

  await prisma.taskRun.create({
    data: { runId: handle.id, projectId: project.id, userId: identity.userId },
  })

  return Response.json({ runId: handle.id })
}
