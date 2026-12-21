"use client"

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useErrorListener,
} from "@liveblocks/react/suspense"
import { Component, useState, type ReactNode } from "react"

import { CanvasFlow } from "@/components/editor/canvas-flow"
import { CanvasError, CanvasLoading } from "@/components/editor/canvas-status"

/** Catches errors thrown while the room's storage loads or renders. */
class CanvasErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  render() {
    return this.state.hasError ? <CanvasError /> : this.props.children
  }
}

/**
 * Connection failures such as refused access or a full room are not thrown, so
 * they are listened for here.
 */
function ConnectionGuard({ children }: { children: ReactNode }) {
  const [hasFailed, setHasFailed] = useState(false)

  useErrorListener((error) => {
    if (error.context.type === "ROOM_CONNECTION_ERROR") setHasFailed(true)
  })

  return hasFailed ? <CanvasError /> : children
}

/** Connects to the project's Liveblocks room and renders its shared canvas. */
export function Canvas({ roomId }: { roomId: string }) {
  return (
    <div className="h-full overflow-hidden rounded-2xl border border-surface-border bg-base">
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        {/* Keyed so that no state carries over to another project's room. */}
        <RoomProvider
          key={roomId}
          id={roomId}
          initialPresence={{ cursor: null, thinking: false }}
        >
          <ConnectionGuard>
            <CanvasErrorBoundary>
              <ClientSideSuspense fallback={<CanvasLoading />}>
                <CanvasFlow projectId={roomId} />
              </ClientSideSuspense>
            </CanvasErrorBoundary>
          </ConnectionGuard>
        </RoomProvider>
      </LiveblocksProvider>
    </div>
  )
}
