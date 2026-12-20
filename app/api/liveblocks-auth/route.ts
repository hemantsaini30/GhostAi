import { currentUser } from "@clerk/nextjs/server"

import { badRequest, forbidden, unauthorized } from "@/lib/api-responses"
import { getCursorColor, getLiveblocks } from "@/lib/liveblocks"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"

/**
 * Issues a Liveblocks access token for one room. The client sends
 * `{ room }`, where the room ID is the project ID.
 */
export async function POST(request: Request) {
  const identity = await getClerkIdentity()
  if (!identity) return unauthorized()

  const body: unknown = await request.json().catch(() => null)
  const room =
    typeof body === "object" && body !== null && "room" in body
      ? body.room
      : null
  if (typeof room !== "string" || !room) return badRequest("Room is required")

  // A missing project is also 403, so it cannot be told apart from no access.
  const project = await getAccessibleProject(room, identity)
  if (!project) return forbidden()

  const liveblocks = getLiveblocks()
  // Private by default: only the token issued below grants access.
  await liveblocks.getOrCreateRoom(project.id, { defaultAccesses: [] })

  const user = await currentUser()
  const session = liveblocks.prepareSession(identity.userId, {
    userInfo: {
      name: user?.fullName || user?.username || identity.email || "Anonymous",
      avatar: user?.imageUrl ?? "",
      color: getCursorColor(identity.userId),
    },
  })
  session.allow(project.id, session.FULL_ACCESS)

  const { status, body: token, error } = await session.authorize()
  if (error) console.error("Liveblocks authorization failed", error)

  return new Response(token, { status })
}
