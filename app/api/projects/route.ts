import { auth } from "@clerk/nextjs/server"

import { badRequest, conflict, unauthorized } from "@/lib/api-responses"
import { Prisma } from "@/lib/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { readProjectInput } from "@/lib/project-input"

/** Lists the projects the current user owns, newest first. */
export async function GET() {
  const { userId } = await auth()
  if (!userId) return unauthorized()

  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: { createdAt: "desc" },
  })

  return Response.json({ projects })
}

export async function POST(request: Request) {
  const { userId } = await auth()
  if (!userId) return unauthorized()

  const input = await readProjectInput(request)
  if (!input) return badRequest("Expected a JSON object with a valid name and id")

  try {
    // Without an `id`, the schema's default applies.
    const project = await prisma.project.create({
      data: {
        id: input.id,
        ownerId: userId,
        name: input.name || "Untitled Project",
      },
    })

    return Response.json({ project }, { status: 201 })
  } catch (error) {
    // P2002: unique constraint, so the ID is taken.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      return conflict("That project ID is already taken")
    }
    throw error
  }
}
