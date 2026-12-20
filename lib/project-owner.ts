import "server-only"

import { auth } from "@clerk/nextjs/server"

import { forbidden, notFound, unauthorized } from "@/lib/api-responses"
import { prisma } from "@/lib/prisma"

/** Returns an error response unless the signed-in user owns the project. */
export async function checkOwner(projectId: string) {
  const { userId } = await auth()
  if (!userId) return unauthorized()

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { ownerId: true },
  })
  if (!project) return notFound()

  return project.ownerId === userId ? null : forbidden()
}
