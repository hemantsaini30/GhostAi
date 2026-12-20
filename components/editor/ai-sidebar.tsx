import { Bot, Sparkles } from "lucide-react"

import { cn } from "@/lib/utils"

interface AiSidebarProps {
  isOpen: boolean
}

/** Placeholder for the AI chat. The navbar's AI button opens and closes it. */
export function AiSidebar({ isOpen }: AiSidebarProps) {
  return (
    <aside
      aria-label="AI copilot"
      inert={!isOpen}
      className={cn(
        // Mirrors ProjectSidebar, on the right.
        "fixed top-16 right-2 bottom-2 z-40 flex w-80 max-w-[calc(100%-1rem)] flex-col rounded-2xl border border-surface-border bg-surface/95 backdrop-blur-md transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%+0.5rem)]"
      )}
    >
      <div className="flex items-center justify-between border-b border-surface-border px-4 py-3">
        <div>
          <h2 className="text-sm font-medium text-copy-primary">AI Copilot</h2>
          <p className="text-xs text-copy-muted">Placeholder panel</p>
        </div>
        <Sparkles className="size-4 text-ai-text" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col justify-between gap-3 overflow-y-auto p-3">
        <div className="flex gap-3 rounded-2xl border border-surface-border bg-elevated p-4">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-ai/15">
            <Bot className="size-4 text-ai-text" />
          </div>
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-medium text-copy-primary">
              Chat surface pending
            </h3>
            <p className="text-xs leading-5 text-copy-muted">
              The toggle is wired. Messaging and generation are intentionally
              out of scope here.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-surface-border bg-elevated/50 p-4">
          <h3 className="text-xs font-medium tracking-[0.2em] text-copy-muted uppercase">
            Future hooks
          </h3>
          <p className="mt-2 text-sm leading-6 text-copy-secondary">
            Prompt composer, run status, and architecture guidance will attach
            to this sidebar.
          </p>
        </div>
      </div>
    </aside>
  )
}
