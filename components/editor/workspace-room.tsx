"use client"

import { LiveblocksProvider, RoomProvider } from "@liveblocks/react/suspense"
import type { ReactNode } from "react"

/**
 * Connects to the project's Liveblocks room. It wraps the whole workspace, so
 * the canvas and the AI sidebar share one room connection.
 */
export function WorkspaceRoom({
  roomId,
  children,
}: {
  roomId: string
  children: ReactNode
}) {
  return (
    <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
      {/* Keyed so that no state carries over to another project's room. */}
      <RoomProvider
        key={roomId}
        id={roomId}
        initialPresence={{ cursor: null, thinking: false, status: null }}
      >
        {children}
      </RoomProvider>
    </LiveblocksProvider>
  )
}
