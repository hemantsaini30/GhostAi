"use client"

import { useCallback, useEffect, useRef } from "react"

import type { SaveStatus } from "@/components/editor/save-status-context"
import type { CanvasEdge, CanvasNode } from "@/types/canvas"

const DEBOUNCE_MS = 2000

interface UseCanvasAutosaveOptions {
  projectId: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  /** False until any saved canvas has been loaded, so empty state is not saved. */
  enabled: boolean
  onStatusChange: (status: SaveStatus) => void
}

/**
 * Saves the canvas through `PUT /api/projects/[projectId]/canvas` a moment
 * after it stops changing. Returns `saveNow` for the Save button.
 */
export function useCanvasAutosave({
  projectId,
  nodes,
  edges,
  enabled,
  onStatusChange,
}: UseCanvasAutosaveOptions) {
  const latest = useRef({ nodes, edges })
  const lastSaved = useRef<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const statusRef = useRef(onStatusChange)

  useEffect(() => {
    latest.current = { nodes, edges }
    statusRef.current = onStatusChange
  })

  const save = useCallback(async () => {
    const body = JSON.stringify(latest.current)
    if (body === lastSaved.current) return

    statusRef.current("saving")
    try {
      const response = await fetch(`/api/projects/${projectId}/canvas`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body,
      })
      if (!response.ok) throw new Error(`Save failed (${response.status})`)
      lastSaved.current = body
      // A newer change may have arrived while saving.
      statusRef.current(
        JSON.stringify(latest.current) === body ? "saved" : "saving"
      )
    } catch {
      statusRef.current("error")
    }
  }, [projectId])

  useEffect(() => {
    if (!enabled) return
    // What is on the canvas when saving starts counts as saved, so merely
    // opening a project writes nothing.
    if (lastSaved.current === null) {
      lastSaved.current = JSON.stringify({ nodes, edges })
      return
    }
    if (JSON.stringify({ nodes, edges }) === lastSaved.current) return

    timer.current = setTimeout(() => void save(), DEBOUNCE_MS)
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [nodes, edges, enabled, save])

  return { saveNow: save }
}
