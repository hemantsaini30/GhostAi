"use client"

import { useState, useSyncExternalStore, type ReactNode } from "react"

import { AiSidebar } from "@/components/editor/ai-sidebar"
import { CreateProjectContext } from "@/components/editor/create-project-context"
import { EditorNavbar } from "@/components/editor/editor-navbar"
import { ProjectDialogs } from "@/components/editor/project-dialogs"
import { ProjectSidebar } from "@/components/editor/project-sidebar"
import { ShareDialog } from "@/components/editor/share-dialog"
import { StarterTemplatesContext } from "@/components/editor/starter-templates-context"
import { useProjectActions } from "@/hooks/use-project-actions"
import type { Project, ProjectLists } from "@/lib/projects"
import { cn } from "@/lib/utils"

/** From this width the workspace sidebars sit beside the canvas. */
const DOCKED_QUERY = "(min-width: 64rem)"

function subscribeToDocked(onChange: () => void) {
  const query = window.matchMedia(DOCKED_QUERY)
  query.addEventListener("change", onChange)
  return () => query.removeEventListener("change", onChange)
}

function useIsDocked() {
  return useSyncExternalStore(
    subscribeToDocked,
    () => window.matchMedia(DOCKED_QUERY).matches,
    () => false
  )
}

interface EditorShellProps {
  children: ReactNode
  projects: Promise<ProjectLists>
  /** The open project. Set in a workspace, absent on the editor home. */
  activeProject?: Project
}

/** Editor chrome: owns the sidebar state shared by the navbar and sidebars. */
export function EditorShell({
  children,
  projects,
  activeProject,
}: EditorShellProps) {
  // Null until toggled: a docked workspace starts with both sidebars open.
  const [sidebarChoice, setSidebarChoice] = useState<boolean | null>(null)
  const [aiSidebarChoice, setAiSidebarChoice] = useState<boolean | null>(null)
  const isDocked = useIsDocked()
  const openByDefault = Boolean(activeProject) && isDocked
  const isSidebarOpen = sidebarChoice ?? openByDefault
  const isAiSidebarOpen = aiSidebarChoice ?? openByDefault
  const projectActions = useProjectActions()
  const [isShareOpen, setIsShareOpen] = useState(false)
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false)
  const [isCanvasReady, setIsCanvasReady] = useState(false)

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-base">
      <EditorNavbar
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setSidebarChoice(!isSidebarOpen)}
        projectName={activeProject?.name}
        isAiSidebarOpen={isAiSidebarOpen}
        onToggleAiSidebar={() => setAiSidebarChoice(!isAiSidebarOpen)}
        onShare={() => setIsShareOpen(true)}
        onOpenTemplates={() => setIsTemplatesOpen(true)}
        canOpenTemplates={isCanvasReady}
      />
      <main
        className={cn(
          "relative min-h-0 flex-1",
          // Padding makes room for the docked sidebars beside the canvas.
          activeProject && "p-2 transition-[padding] duration-200 ease-out",
          activeProject && isSidebarOpen && "lg:pl-[19rem]",
          activeProject && isAiSidebarOpen && "lg:pr-[21rem]"
        )}
      >
        <CreateProjectContext value={projectActions.openCreate}>
          <StarterTemplatesContext
            value={{
              isOpen: isTemplatesOpen,
              onOpenChange: setIsTemplatesOpen,
              onReadyChange: setIsCanvasReady,
            }}
          >
            {children}
          </StarterTemplatesContext>
        </CreateProjectContext>
      </main>
      <ProjectSidebar
        isOpen={isSidebarOpen}
        onClose={() => setSidebarChoice(false)}
        projects={projects}
        activeProject={activeProject}
        onCreate={projectActions.openCreate}
        onRename={projectActions.openRename}
        onDelete={projectActions.openDelete}
      />
      {activeProject && (
        <>
          <AiSidebar isOpen={isAiSidebarOpen} />
          <ShareDialog
            project={activeProject}
            open={isShareOpen}
            onOpenChange={setIsShareOpen}
          />
        </>
      )}
      <ProjectDialogs {...projectActions} />
    </div>
  )
}
