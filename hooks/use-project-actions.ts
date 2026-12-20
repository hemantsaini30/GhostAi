"use client"

import { useRouter } from "next/navigation"
import { useState, type FormEvent } from "react"

import { createIdSuffix, createProjectId, type Project } from "@/lib/projects"

export type ProjectDialog =
  | { type: "create"; suffix: string }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project }

/** Dialog, form and request state for creating, renaming and deleting. */
export function useProjectActions() {
  const router = useRouter()
  // `dialog` outlives `isOpen` so the content stays put while closing.
  const [dialog, setDialog] = useState<ProjectDialog | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  // The new project's ID, which is also its Liveblocks room ID.
  const roomId =
    dialog?.type === "create" ? createProjectId(name, dialog.suffix) : ""

  function open(next: ProjectDialog) {
    setDialog(next)
    setName(next.type === "rename" ? next.project.name : "")
    setError("")
    setIsOpen(true)
  }

  /** Sends the request for the open dialog. Returns whether it succeeded. */
  async function send(current: ProjectDialog) {
    const url =
      current.type === "create"
        ? "/api/projects"
        : `/api/projects/${current.project.id}`
    const method = { create: "POST", rename: "PATCH", delete: "DELETE" }
    const body = {
      create: { id: roomId, name: name.trim() },
      rename: { name: name.trim() },
      delete: undefined,
    }[current.type]

    const response = await fetch(url, {
      method: method[current.type],
      headers: body && { "Content-Type": "application/json" },
      body: body && JSON.stringify(body),
    })

    // A new suffix lets the next try get past a taken ID.
    if (current.type === "create" && response.status === 409) {
      setDialog({ type: "create", suffix: createIdSuffix() })
    }

    return response.ok
  }

  async function submit(event?: FormEvent) {
    event?.preventDefault()
    if (!dialog || !isOpen || isLoading) return
    if (dialog.type !== "delete" && !name.trim()) return
    if (dialog.type === "create" && !roomId) return

    setIsLoading(true)
    setError("")
    try {
      if (!(await send(dialog))) throw new Error("Request failed")

      setIsOpen(false)

      if (dialog.type === "create") {
        router.push(`/editor/${roomId}`)
      } else if (
        dialog.type === "delete" &&
        window.location.pathname === `/editor/${dialog.project.id}`
      ) {
        router.push("/editor")
      }
      // The project lists come from the layout, which navigation keeps.
      router.refresh()
    } catch {
      setError("Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return {
    dialog,
    isOpen,
    name,
    roomId,
    isLoading,
    error,
    setName,
    openCreate: () => open({ type: "create", suffix: createIdSuffix() }),
    openRename: (project: Project) => open({ type: "rename", project }),
    openDelete: (project: Project) => open({ type: "delete", project }),
    close: () => setIsOpen(false),
    submit,
  }
}

export type ProjectActions = ReturnType<typeof useProjectActions>
