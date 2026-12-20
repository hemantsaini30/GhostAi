"use client"

import { Loader2, TriangleAlert } from "lucide-react"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"

/** How long loading may take before the user is told something is wrong. */
const SLOW_AFTER_MS = 10_000

export function CanvasLoading() {
  // Liveblocks retries server and network failures without reporting an error,
  // so a long wait is the only sign of them.
  const [isSlow, setIsSlow] = useState(false)

  useEffect(() => {
    const timeout = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div
      role="status"
      className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <Loader2 className="size-5 animate-spin text-brand" />
      <p className="text-sm text-copy-muted">Loading canvas…</p>
      {isSlow && (
        <p className="max-w-xs text-sm text-copy-muted">
          This is taking longer than usual. Check your connection or reload the
          page.
        </p>
      )}
    </div>
  )
}

export function CanvasError() {
  return (
    <div
      role="alert"
      className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center"
    >
      <TriangleAlert className="size-8 text-error" />
      <h2 className="text-base font-semibold text-copy-primary">
        Couldn&apos;t connect to the canvas
      </h2>
      <p className="max-w-xs text-sm text-copy-muted">
        The collaboration service did not let this session in. Reload to try
        again.
      </p>
      <Button variant="outline" onClick={() => window.location.reload()}>
        Reload
      </Button>
    </div>
  )
}
