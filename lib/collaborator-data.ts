import "server-only"

import { clerkClient } from "@clerk/nextjs/server"

import type { Collaborator } from "@/lib/collaborators"
import { prisma } from "@/lib/prisma"

/** Most email addresses Clerk accepts in one user query. */
const CLERK_BATCH_SIZE = 100

type Profile = Pick<Collaborator, "name" | "imageUrl">

/** Clerk profiles of the users who have verified one of these emails. */
async function getProfiles(emails: string[]) {
  const profiles = new Map<string, Profile>()
  const client = await clerkClient()

  for (let start = 0; start < emails.length; start += CLERK_BATCH_SIZE) {
    const { data } = await client.users.getUserList({
      emailAddress: emails.slice(start, start + CLERK_BATCH_SIZE),
      limit: 500,
    })

    for (const user of data) {
      for (const address of user.emailAddresses) {
        // Anyone can add an address; only a verified one identifies them.
        if (address.verification?.status !== "verified") continue

        profiles.set(address.emailAddress.toLowerCase(), {
          name: user.fullName,
          imageUrl: user.imageUrl,
        })
      }
    }
  }

  return profiles
}

/** A project's collaborators, oldest first, with their Clerk name and avatar. */
export async function getCollaborators(
  projectId: string
): Promise<Collaborator[]> {
  const rows = await prisma.projectCollaborator.findMany({
    where: { projectId },
    select: { id: true, email: true },
    orderBy: { createdAt: "asc" },
  })
  if (rows.length === 0) return []

  // Without Clerk the list still works, showing emails only.
  const profiles = await getProfiles(rows.map((row) => row.email)).catch(
    (error: unknown) => {
      console.error("Could not load collaborator profiles", error)
      return new Map<string, Profile>()
    }
  )

  return rows.map((row) => ({
    ...row,
    name: null,
    imageUrl: null,
    ...profiles.get(row.email.toLowerCase()),
  }))
}
