import "server-only"

import { getClerkIdentity } from "@/lib/project-access"
import { prisma } from "@/lib/prisma"
import type { ProjectLists } from "@/lib/projects"

/** The current user's own projects and the ones shared with them. */
export async function getProjectLists(): Promise<ProjectLists> {
  const identity = await getClerkIdentity()
  if (!identity) return { owned: [], shared: [] }

  const { userId, email } = identity

  const query = {
    select: { id: true, name: true },
    orderBy: { createdAt: "desc" },
  } as const

  const [owned, shared] = await Promise.all([
    prisma.project.findMany({ ...query, where: { ownerId: userId } }),
    email
      ? prisma.project.findMany({
          ...query,
          where: {
            ownerId: { not: userId },
            collaborators: {
              some: { email: { equals: email, mode: "insensitive" } },
            },
          },
        })
      : [],
  ])

  return {
    owned: owned.map((project) => ({ ...project, isOwner: true })),
    shared: shared.map((project) => ({ ...project, isOwner: false })),
  }
}
