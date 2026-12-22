"use client"

import { useAuth } from "@clerk/nextjs"
import { shallow, useOthersMapped } from "@liveblocks/react/suspense"
import { Loader2 } from "lucide-react"
import { useStore, ViewportPortal } from "@xyflow/react"

/**
 * Other participants' cursors. Positions are in canvas coordinates, so each
 * cursor stays over the same spot however this user has panned and zoomed.
 */
export function LiveCursors() {
  const { userId } = useAuth()
  const zoom = useStore((state) => state.transform[2])
  const others = useOthersMapped(
    (other) => ({
      id: other.id,
      name: other.info.name,
      color: other.info.color,
      cursor: other.presence.cursor,
      thinking: other.presence.thinking === true,
    }),
    shallow
  )

  if (!userId) return null

  return (
    <ViewportPortal>
      {others.map(([connectionId, { id, name, color, cursor, thinking }]) => {
        // The current user's other tabs are not shown either.
        if (id === userId || !cursor) return null

        return (
          <div
            key={connectionId}
            className="pointer-events-none absolute top-0 left-0 z-[2000] transition-transform duration-100 ease-linear"
            style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)` }}
          >
            {/* Undoes the canvas zoom, so cursors keep one size on screen. */}
            <div
              className="origin-top-left"
              style={{ transform: `scale(${1 / zoom})` }}
            >
              <svg
                aria-hidden
                width="16"
                height="16"
                viewBox="0 0 16 16"
                className="block"
                fill={color}
              >
                <path d="M0 0L5.5 15L8 8L15 5.5Z" />
              </svg>
              <span
                className="absolute top-4 left-3 flex max-w-40 items-center gap-1 rounded-xl px-2 py-0.5 text-xs font-medium whitespace-nowrap text-[var(--bg-base)]"
                style={{ backgroundColor: color }}
              >
                {thinking && (
                  <Loader2 aria-label="Thinking" className="size-3 shrink-0 animate-spin" />
                )}
                <span className="truncate">{name}</span>
              </span>
            </div>
          </div>
        )
      })}
    </ViewportPortal>
  )
}
