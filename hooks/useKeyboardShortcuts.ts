"use client"

import type { ReactFlowInstance } from "@xyflow/react"
import { useEffect } from "react"

/** Shared with the control bar, so a key and its button move the same way. */
export const ZOOM_ANIMATION = { duration: 200 }

interface KeyboardShortcutsOptions {
  flow: Pick<ReactFlowInstance, "zoomIn" | "zoomOut">
  undo: () => void
  redo: () => void
}

/** Keys typed into a text field belong to it, including its own undo. */
function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || target.matches("input, textarea")
}

/** Zoom and history shortcuts for the canvas, listened for on `window`. */
export function useKeyboardShortcuts({
  flow,
  undo,
  redo,
}: KeyboardShortcutsOptions) {
  const { zoomIn, zoomOut } = flow

  useEffect(() => {
    function getAction(event: KeyboardEvent) {
      if (event.altKey) return null

      if (event.metaKey || event.ctrlKey) {
        const key = event.key.toLowerCase()
        if (key === "z") return event.shiftKey ? redo : undo
        if (key === "y" && !event.shiftKey) return redo
        // Leaves the browser's own zoom on Cmd/Ctrl with `+` and `-`.
        return null
      }

      if (event.key === "+" || event.key === "=") {
        return () => zoomIn(ZOOM_ANIMATION)
      }
      if (event.key === "-") return () => zoomOut(ZOOM_ANIMATION)
      return null
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (isEditable(event.target)) return

      const action = getAction(event)
      if (!action) return

      event.preventDefault()
      action()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [zoomIn, zoomOut, undo, redo])
}
