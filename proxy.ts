import { clerkMiddleware } from "@clerk/nextjs/server"

import { unauthorized } from "@/lib/api-responses"
import { SIGN_IN_URL, SIGN_UP_URL } from "@/lib/auth-routes"

const PUBLIC_PATHS = [SIGN_IN_URL, SIGN_UP_URL].map(
  // The env vars may hold a path or a full URL.
  (url) => new URL(url, "http://localhost").pathname
)

/** A public path and its sub-steps, such as /sign-in/factor-one. */
function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  )
}

// Everything that is not an auth page requires a signed-in user. API requests
// get a 401; `auth.protect()` would answer them with a 404.
export default clerkMiddleware(
  async (auth, request) => {
    const { pathname } = request.nextUrl
    if (isPublicPath(pathname)) return

    if (pathname.startsWith("/api/")) {
      const { userId } = await auth()
      if (!userId) return unauthorized()
      return
    }

    await auth.protect()
  },
  { signInUrl: SIGN_IN_URL, signUpUrl: SIGN_UP_URL }
)

export const config = {
  matcher: [
    // Skip Next.js internals and static files.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes.
    "/(api|trpc)(.*)",
  ],
}
