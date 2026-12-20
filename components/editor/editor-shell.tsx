"use client"

import { useState, type ReactNode } from "react"

import { CreateProjectContext } from "@/components/editor/create-project-context"
import { EditorNavbar } from "@/components/editor/editor-navbar"
import { ProjectDialogs } from "@/components/editor/project-dialogs"
import { ProjectSidebar } from "@/components/editor/project-sidebar"
import { useProjectActions } from "@/hooks/use-project-actions"
import type { ProjectLists } from "@/lib/projects"

interface EditorShellProps {
  children: ReactNode
  projects: Promise<ProjectLists>
}

/** Editor chrome: owns the sidebar state shared by the navbar and sidebar. */
export function EditorShell({ children, projects }: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const projectActions = useProjectActions()

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-base">
      <EditorNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((isOpen) => !isOpen)}
      />
      <main className="relative min-h-0 flex-1">
        <CreateProjectContext value={projectActions.openCreate}>
          {children}
        </CreateProjectContext>
      </main>
      <ProjectSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        projects={projects}
        onCreate={projectActions.openCreate}
        onRename={projectActions.openRename}
        onDelete={projectActions.openDelete}
      />
      <ProjectDialogs {...projectActions} />
    </div>
  )
}
