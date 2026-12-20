import {
  FolderOpen,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
  type LucideIcon,
} from "lucide-react"
import Link from "next/link"
import { Suspense, use } from "react"

import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Project, ProjectLists } from "@/lib/projects"
import { cn } from "@/lib/utils"

interface ProjectSidebarProps {
  isOpen: boolean
  onClose: () => void
  projects: Promise<ProjectLists>
  activeProject?: Project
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
  activeId?: string
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

function ProjectList({
  projects,
  activeId,
  onRename,
  onDelete,
}: ProjectListProps) {
  return (
    <ul className="flex h-full flex-col gap-1 overflow-y-auto">
      {projects.map((project) => (
        <li
          key={project.id}
          className={cn(
            "group flex min-h-10 shrink-0 items-center gap-1 rounded-xl border pr-1",
            project.id === activeId
              ? "border-brand/30 bg-accent-dim"
              : "border-transparent hover:bg-subtle"
          )}
        >
          <Link
            href={`/editor/${project.id}`}
            aria-current={project.id === activeId ? "page" : undefined}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2 py-2 pl-3 text-sm",
              project.id === activeId
                ? "text-copy-primary"
                : "text-copy-secondary"
            )}
          >
            {project.id === activeId && (
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full bg-brand"
              />
            )}
            <span className="truncate">{project.name}</span>
          </Link>
          {project.isOwner && (
            // Revealed on hover or focus; always visible on touch screens.
            <div className="flex gap-1 pointer-fine:opacity-0 pointer-fine:group-focus-within:opacity-100 pointer-fine:group-hover:opacity-100">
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
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

interface ProjectTabProps {
  projects: Promise<ProjectLists>
  list: keyof ProjectLists
  activeId?: string
  onRename: (project: Project) => void
  onDelete: (project: Project) => void
}

const EMPTY = {
  owned: { icon: FolderOpen, message: "No projects yet" },
  shared: { icon: Users, message: "Nothing shared with you" },
}

/** One tab's list. Suspends until the server has sent the projects. */
function ProjectTab({
  projects,
  list,
  activeId,
  onRename,
  onDelete,
}: ProjectTabProps) {
  const items = use(projects)[list]

  if (items.length === 0) return <EmptyState {...EMPTY[list]} />

  return (
    <ProjectList
      projects={items}
      activeId={activeId}
      onRename={onRename}
      onDelete={onDelete}
    />
  )
}

export function ProjectSidebar({
  isOpen,
  onClose,
  projects,
  activeProject,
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
          className={cn(
            "fixed inset-0 z-30 bg-background/70",
            // A docked workspace sidebar needs no scrim.
            activeProject ? "lg:hidden" : "md:hidden"
          )}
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

        <Tabs
          // Open on the tab that holds the current project.
          defaultValue={
            activeProject?.isOwner === false ? "shared" : "my-projects"
          }
          className="min-h-0 flex-1 p-3"
        >
          <TabsList className="w-full rounded-full">
            <TabsTrigger value="my-projects" className="rounded-full">My Projects</TabsTrigger>
            <TabsTrigger value="shared" className="rounded-full">Shared</TabsTrigger>
          </TabsList>
          <TabsContent value="my-projects">
            <Suspense fallback={loading}>
              <ProjectTab
                projects={projects}
                list="owned"
                activeId={activeProject?.id}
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
                activeId={activeProject?.id}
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
