"use client"

import { createContext, useContext } from "react"

interface StarterTemplatesContextValue {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  /** The canvas reports when it can take an import. */
  onReadyChange: (ready: boolean) => void
}

/**
 * Links the navbar button, owned by the editor shell, to the modal, which the
 * canvas renders because importing writes to its shared state.
 */
export const StarterTemplatesContext =
  createContext<StarterTemplatesContextValue | null>(null)

export function useStarterTemplates() {
  const value = useContext(StarterTemplatesContext)
  if (!value) {
    throw new Error("useStarterTemplates must be used inside the editor shell")
  }
  return value
}
