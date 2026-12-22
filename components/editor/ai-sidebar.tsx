"use client"

import { Bot, X } from "lucide-react"

import { AiChat } from "@/components/editor/ai-chat"
import { AiSpecs } from "@/components/editor/ai-specs"
import { useAiActivity } from "@/hooks/use-ai-activity"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

interface AiSidebarProps {
  isOpen: boolean
  onClose: () => void
  roomId: string
}

// The dark: variants are needed to replace the ones in the Tabs primitive.
const TAB_CLASS =
  "rounded-full text-copy-muted dark:text-copy-muted data-active:bg-ai/15 data-active:text-ai-text dark:data-active:border-transparent dark:data-active:bg-ai/15 dark:data-active:text-ai-text dark:data-active:hover:text-ai-text"

/** The floating AI workspace. The parent owns whether it is open. */
export function AiSidebar({ isOpen, onClose, roomId }: AiSidebarProps) {
  const { isGenerating, statusText } = useAiActivity()

  return (
    <aside
      aria-label="AI Workspace"
      inert={!isOpen}
      className={cn(
        // Mirrors ProjectSidebar, on the right.
        "fixed top-16 right-2 bottom-2 z-40 flex w-80 max-w-[calc(100%-1rem)] flex-col rounded-2xl border border-surface-border bg-background/95 backdrop-blur-md transition-transform duration-200 ease-out",
        isOpen ? "translate-x-0" : "translate-x-[calc(100%+0.5rem)]"
      )}
    >
      <div className="flex items-center gap-3 border-b border-surface-border py-2 pr-2 pl-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-ai/15">
          <Bot className="size-4 text-ai-text" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-medium text-copy-primary">
            AI Workspace
          </h2>
          <p className="text-xs text-copy-muted">Collaborate with Ghost AI</p>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          aria-label="Close AI sidebar"
        >
          <X className="size-5" />
        </Button>
      </div>

      <Tabs defaultValue="architect" className="min-h-0 flex-1 p-3">
        <TabsList className="w-full rounded-full">
          <TabsTrigger value="architect" className={TAB_CLASS}>
            AI Architect
          </TabsTrigger>
          <TabsTrigger value="specs" className={TAB_CLASS}>
            Specs
          </TabsTrigger>
        </TabsList>
        {/* Kept mounted so switching tabs does not lose the chat. */}
        <TabsContent value="architect" keepMounted className="min-h-0">
          <AiChat
            roomId={roomId}
            isGenerating={isGenerating}
            statusText={statusText}
          />
        </TabsContent>
        <TabsContent value="specs" className="min-h-0 overflow-y-auto">
          <AiSpecs projectId={roomId} />
        </TabsContent>
      </Tabs>
    </aside>
  )
}
