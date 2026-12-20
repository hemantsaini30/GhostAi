import "server-only"

import { Liveblocks } from "@liveblocks/node"

const globalForLiveblocks = global as typeof globalThis & {
  liveblocks?: Liveblocks
}

/**
 * The cached Liveblocks node client. Created on first use, not on import, so
 * that `next build` does not need the secret key.
 */
export function getLiveblocks() {
  if (!globalForLiveblocks.liveblocks) {
    const secret = process.env.LIVEBLOCKS_SECRET_KEY

    if (!secret) {
      throw new Error("LIVEBLOCKS_SECRET_KEY is not set")
    }

    globalForLiveblocks.liveblocks = new Liveblocks({ secret })
  }

  return globalForLiveblocks.liveblocks
}

/** The vivid colors of the canvas node palette (`context/ui-context.md`). */
const CURSOR_COLORS = [
  "#52A8FF",
  "#BF7AF0",
  "#FF990A",
  "#FF6166",
  "#F75F8F",
  "#62C073",
  "#0AC7B4",
]

/** The same user ID always gets the same color. */
export function getCursorColor(userId: string) {
  let hash = 0
  for (let index = 0; index < userId.length; index++) {
    // `>>> 0` keeps the hash an unsigned 32-bit integer.
    hash = (hash * 31 + userId.charCodeAt(index)) >>> 0
  }

  return CURSOR_COLORS[hash % CURSOR_COLORS.length]
}
