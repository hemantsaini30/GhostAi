"use client"

import {
  ClientSideSuspense,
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

/** Renders the project's shared canvas inside the workspace's room. */
export function Canvas({ roomId }: { roomId: string }) {
  return (
    <div className="h-full overflow-hidden rounded-2xl border border-surface-border bg-base">
      <ConnectionGuard>
        <CanvasErrorBoundary>
          <ClientSideSuspense fallback={<CanvasLoading />}>
            <CanvasFlow projectId={roomId} />
          </ClientSideSuspense>
        </CanvasErrorBoundary>
      </ConnectionGuard>
    </div>
  )
}
