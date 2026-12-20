"use client"

import { useState, type FormEvent } from "react"

import { MOCK_PROJECTS } from "@/lib/mock-projects"
import { slugify, type Project } from "@/lib/projects"

export type ProjectDialog =
  | { type: "create" }
  | { type: "rename"; project: Project }
  | { type: "delete"; project: Project }

/**
 * Dialog, form and loading state for project actions. Changes only touch the
 * in-memory mock list, so they are lost on reload.
 */
export function useProjectDialogs() {
  const [projects, setProjects] = useState(MOCK_PROJECTS)
  // `dialog` outlives `isOpen` so the content stays put while closing.
  const [dialog, setDialog] = useState<ProjectDialog | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const [name, setName] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const slug = slugify(name)

  function open(next: ProjectDialog) {
    setDialog(next)
    setName(next.type === "rename" ? next.project.name : "")
    setIsOpen(true)
  }

  /** Applies the open dialog's change to the list, then closes it. */
  async function submit(event?: FormEvent) {
    event?.preventDefault()
    if (!dialog || !isOpen || isLoading) return

    const trimmedName = name.trim()
    // A name needs at least one letter or digit to produce a slug.
    if (dialog.type !== "delete" && !slug) return

    setIsLoading(true)
    try {
      if (dialog.type === "create") {
        const id = `mock-${Date.now()}`
        setProjects((list) => [
          ...list,
          { id, name: trimmedName, slug, isOwner: true },
        ])
      } else if (dialog.type === "rename") {
        const { id } = dialog.project
        setProjects((list) =>
          list.map((project) =>
            project.id === id
              ? { ...project, name: trimmedName, slug }
              : project
          )
        )
      } else {
        const { id } = dialog.project
        setProjects((list) => list.filter((project) => project.id !== id))
      }
      setIsOpen(false)
    } finally {
      setIsLoading(false)
    }
  }

  return {
    projects,
    dialog,
    isOpen,
    name,
    slug,
    isLoading,
    setName,
    openCreate: () => open({ type: "create" }),
    openRename: (project: Project) => open({ type: "rename", project }),
    openDelete: (project: Project) => open({ type: "delete", project }),
    close: () => setIsOpen(false),
    submit,
  }
}

export type ProjectDialogsState = ReturnType<typeof useProjectDialogs>
