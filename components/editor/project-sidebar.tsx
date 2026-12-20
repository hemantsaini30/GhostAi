import {
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import { Suspense, use } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Project, ProjectLists } from "@/lib/projects"
import { cn } from "@/lib/utils"

interface ProjectSidebarProps {
  isOpen: boolean
  onClose: () => void
  projects: Promise<ProjectLists>
  onCreate: () => void
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

interface EmptyStateProps {
  icon: LucideIcon
  message: string
}

function EmptyState({ icon: Icon, message }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 text-copy-muted">
      <Icon className="h-8 w-8" />
      <p>{message}</p>
    </div>
  )
}

interface ProjectListProps {
  projects: Project[]
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

function ProjectList({ projects, onRename, onDelete }: ProjectListProps) {
  return (
    <ul className="flex h-full flex-col gap-1 overflow-y-auto">
      {projects.map((project) => (
        <li
          key={project.id}
          className="flex min-h-10 shrink-0 items-center gap-1 rounded-xl pr-1 pl-3 hover:bg-subtle"
        >
          <span className="min-w-0 flex-1 truncate text-sm text-copy-secondary">
            {project.name}
          </span>
          {project.isOwner && (
            <>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onRename(project)}
                aria-label={`Rename ${project.name}`}
              >
                <Pencil />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => onDelete(project)}
                aria-label={`Delete ${project.name}`}
              >
                <Trash2 />
              </Button>
            </>
          )}
        </li>
      ))}
    </ul>
  )
}

interface ProjectTabProps {
  projects: Promise<ProjectLists>
  list: keyof ProjectLists
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

const EMPTY = {
  owned: { icon: FolderOpen, message: "No projects yet" },
  shared: { icon: Users, message: "Nothing shared with you" },
}

/** One tab's list. Suspends until the server has sent the projects. */
function ProjectTab({ projects, list, onRename, onDelete }: ProjectTabProps) {
  const items = use(projects)[list]

  if (items.length === 0) return <EmptyState {...EMPTY[list]} />

  return (
    <ProjectList projects={items} onRename={onRename} onDelete={onDelete} />
  )
}

export function ProjectSidebar({
  isOpen,
  onClose,
  projects,
  onCreate,
  onRename,
  onDelete,
}: ProjectSidebarProps) {
  const loading = <p className="p-3 text-sm text-copy-muted">Loading…</p>

  return (
    <>
      {/* Mobile only: a scrim that closes the sidebar when tapped. */}
      {isOpen && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-30 bg-background/70 md:hidden"
        />
      )}
      <aside
        aria-label="Projects"
        inert={!isOpen}
        className={cn(
          // Fixed below the h-14 navbar, so it floats over the canvas.
          "fixed top-16 bottom-2 left-2 z-40 flex w-72 flex-col rounded-2xl border border-surface-border bg-surface/95 backdrop-blur-md transition-transform duration-200 ease-out",
          // The extra 0.5rem clears the left inset when closed.
          isOpen ? "translate-x-0" : "-translate-x-[calc(100%+0.5rem)]"
        )}
      >
        <div className="flex items-center justify-between border-b border-surface-border py-2 pr-2 pl-4">
          <h2 className="text-sm font-medium text-copy-primary">Projects</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label="Close projects sidebar"
          >
            <X className="size-5" />
          </Button>
        </div>

        <Tabs defaultValue="my-projects" className="min-h-0 flex-1 p-3">
          <TabsList className="w-full">
            <TabsTrigger value="my-projects">My Projects</TabsTrigger>
            <TabsTrigger value="shared">Shared</TabsTrigger>
          </TabsList>
          <TabsContent value="my-projects">
            <Suspense fallback={loading}>
              <ProjectTab
                projects={projects}
                list="owned"
                onRename={onRename}
                onDelete={onDelete}
              />
            </Suspense>
          </TabsContent>
          <TabsContent value="shared">
            <Suspense fallback={loading}>
              <ProjectTab
                projects={projects}
                list="shared"
                onRename={onRename}
                onDelete={onDelete}
              />
            </Suspense>
          </TabsContent>
        </Tabs>

        <div className="border-t border-surface-border p-3">
          <Button size="lg" className="w-full" onClick={onCreate}>
            <Plus />
            New Project
          </Button>
        </div>
      </aside>
    </>
  )
}
