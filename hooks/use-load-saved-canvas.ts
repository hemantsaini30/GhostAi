"use client"

import { useEffect, useRef } from "react"

import type { CanvasEdge, CanvasNode } from "@/types/canvas"

interface UseLoadSavedCanvasOptions {
  projectId: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  onLoad: (canvas: { nodes: CanvasNode[]; edges: CanvasEdge[] }) => void
  /** Called once the load is decided, whether or not anything was loaded. */
  onSettled: () => void
}

/**
 * Once per mount: if the room is empty, fills it from the project's saved
 * canvas. A room that already has nodes or edges is never touched.
 */
export function useLoadSavedCanvas({
  projectId,
  nodes,
  edges,
  onLoad,
  onSettled,
}: UseLoadSavedCanvasOptions) {
  const started = useRef(false)
  const initiallyEmpty = useRef(nodes.length === 0 && edges.length === 0)
  const callbacks = useRef({ onLoad, onSettled })

  useEffect(() => {
    callbacks.current = { onLoad, onSettled }
  })

  useEffect(() => {
    if (started.current) return
    started.current = true

    if (!initiallyEmpty.current) {
      callbacks.current.onSettled()
      return
    }

    fetch(`/api/projects/${projectId}/canvas`)
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        const canvas = data?.canvas
        if (
          canvas &&
          Array.isArray(canvas.nodes) &&
          Array.isArray(canvas.edges) &&
          canvas.nodes.length + canvas.edges.length > 0
        ) {
          callbacks.current.onLoad(canvas)
        }
      })
      .catch(() => {})
      .finally(() => callbacks.current.onSettled())
  }, [projectId])
}
