"use client"

import { createContext, useContext } from "react"

export type SaveStatus = "idle" | "saving" | "saved" | "error"

interface SaveStatusContextValue {
  status: SaveStatus
  onStatusChange: (status: SaveStatus) => void
  /** The canvas registers its save function while it is mounted. */
  onSaveNowChange: (saveNow: (() => Promise<void>) | null) => void
}

/** Links the autosave in the canvas to the Save button in the navbar. */
export const SaveStatusContext = createContext<SaveStatusContextValue | null>(
  null
)

export function useSaveStatus() {
  const value = useContext(SaveStatusContext)
  if (!value) {
    throw new Error("useSaveStatus must be used inside the editor shell")
  }
  return value
}
