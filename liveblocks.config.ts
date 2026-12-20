// Global Liveblocks types for the app.
// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
declare global {
  interface Liveblocks {
    // Each user's Presence, for useMyPresence, useOthers, etc.
    Presence: {
      /** Cursor position on the canvas. Null when the pointer is off it. */
      cursor: { x: number; y: number } | null
      isThinking: boolean
    }

    // Set by POST /api/liveblocks-auth, read through useSelf, useOthers, etc.
    UserMeta: {
      /** Clerk user ID. */
      id: string
      info: {
        name: string
        /** Avatar image URL. */
        avatar: string
        /** Cursor color, as a hex value. */
        color: string
      }
    }
  }
}

export {}
