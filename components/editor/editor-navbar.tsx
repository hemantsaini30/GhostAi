import { UserButton } from "@clerk/nextjs"
import {
  AlertCircle,
  Check,
  LayoutTemplate,
  Loader2,
  Save,
  PanelLeftClose,
  PanelLeftOpen,
  Share2,
  Sparkles,
} from "lucide-react"

import type { SaveStatus } from "@/components/editor/save-status-context"
import { Button } from "@/components/ui/button"

interface EditorNavbarProps {
  isSidebarOpen: boolean
  onToggleSidebar: () => void
  /** Set in a workspace, which also shows the project actions. */
  projectName?: string
  isAiSidebarOpen: boolean
  onToggleAiSidebar: () => void
  onShare: () => void
  onOpenTemplates: () => void
  /** False until the canvas can take an import. */
  canOpenTemplates: boolean
  saveStatus: SaveStatus
  onSave: () => void
}

const SAVE_LABELS = {
  idle: "Save",
  saving: "Saving…",
  saved: "Saved",
  error: "Save failed",
} as const

const SAVE_ICONS = {
  idle: Save,
  saving: Loader2,
  saved: Check,
  error: AlertCircle,
} as const

export function EditorNavbar({
  isSidebarOpen,
  onToggleSidebar,
  projectName,
  isAiSidebarOpen,
  onToggleAiSidebar,
  onShare,
  onOpenTemplates,
  canOpenTemplates,
  saveStatus,
  onSave,
}: EditorNavbarProps) {
  const SaveIcon = SAVE_ICONS[saveStatus]
  const ToggleIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen

  return (
    <header className="flex h-14 shrink-0 items-center border-b border-surface-border bg-surface px-3">
      <div className="flex min-w-0 flex-1 items-center justify-start gap-2">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={isSidebarOpen}
        >
          <ToggleIcon className="size-5" />
        </Button>
        {projectName && (
          <div className="min-w-0">
            <h1 className="truncate text-sm font-medium text-copy-primary">
              {projectName}
            </h1>
            <p className="text-xs text-copy-muted">Workspace</p>
          </div>
        )}
      </div>
      <div className="flex shrink-0 items-center justify-end gap-2 pl-2">
        {projectName && (
          <>
            <Button
              variant="ghost"
              className="text-copy-secondary"
              onClick={onOpenTemplates}
              disabled={!canOpenTemplates}
              aria-label="Starter templates"
            >
              <LayoutTemplate />
              <span className="hidden sm:inline">Templates</span>
            </Button>
            <Button
              variant="ghost"
              className={
                saveStatus === "error" ? "text-red-400" : "text-copy-secondary"
              }
              onClick={onSave}
              disabled={saveStatus === "saving"}
              aria-live="polite"
            >
              <SaveIcon
                className={saveStatus === "saving" ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">
                {SAVE_LABELS[saveStatus]}
              </span>
            </Button>
            <Button
              variant="ghost"
              className="text-copy-secondary"
              onClick={onShare}
            >
              <Share2 />
              Share
            </Button>
            <Button
              variant={isAiSidebarOpen ? "default" : "outline"}
              onClick={onToggleAiSidebar}
              aria-label={
                isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"
              }
              aria-expanded={isAiSidebarOpen}
            >
              <Sparkles />
              AI
            </Button>
          </>
        )}
        {/* The workspace shows it in the presence group on the canvas. */}
        {!projectName && <UserButton />}
      </div>
    </header>
  )
}
