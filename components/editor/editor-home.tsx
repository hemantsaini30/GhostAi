"use client"

import { Plus } from "lucide-react"

import { useCreateProject } from "@/components/editor/create-project-context"
import { Button } from "@/components/ui/button"

export function EditorHome() {
  const openCreate = useCreateProject()

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold text-copy-primary">
          Create a project or open an existing one
        </h1>
        <p className="text-sm text-copy-muted">
          Start a new architecture workspace, or choose a project from the
          sidebar.
        </p>
      </div>
      <Button size="lg" onClick={openCreate}>
        <Plus />
        New Project
      </Button>
    </div>
  )
}
