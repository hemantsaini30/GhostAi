import "server-only"

import { auth, currentUser } from "@clerk/nextjs/server"
import { cache } from "react"

import { prisma } from "@/lib/prisma"

export interface ClerkIdentity {
  userId: string
  /** The primary email address, which collaborators are invited by. */
  email: string | undefined
}

/** The signed-in user, or null. Looked up once per request. */
export const getClerkIdentity = cache(
  async (): Promise<ClerkIdentity | null> => {
    const { userId } = await auth()
    if (!userId) return null

    const user = await currentUser()
    return { userId, email: user?.primaryEmailAddress?.emailAddress }
  }
)

/**
 * The project, if the user owns it or collaborates on it. Null both when it
 * does not exist and when they have no access, so the two look the same.
 */
export async function getAccessibleProject(
  projectId: string,
  { userId, email }: ClerkIdentity
) {
  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      OR: [
        { ownerId: userId },
        ...(email
          ? [
              {
                collaborators: {
                  some: {
                    email: { equals: email, mode: "insensitive" as const },
                  },
                },
              },
            ]
          : []),
      ],
    },
    select: { id: true, name: true, ownerId: true },
  })
  if (!project) return null

  return {
    id: project.id,
    name: project.name,
    isOwner: project.ownerId === userId,
  }
}
