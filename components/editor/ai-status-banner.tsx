"use client"

import { useOthers } from "@liveblocks/react/suspense"
import { Panel } from "@xyflow/react"
import { Loader2, Sparkles } from "lucide-react"

/**
 * Shows what the AI agent is doing. The agent's progress is its Liveblocks
 * presence (`thinking` and `status`), so every participant sees the same text.
 */
export function AiStatusBanner() {
  const status = useOthers((others) => {
    const agent = others.find((other) => other.presence.status)
    return agent
      ? { text: agent.presence.status, thinking: agent.presence.thinking }
      : null
  }, (a, b) => a?.text === b?.text && a?.thinking === b?.thinking)

  if (!status) return null

  return (
    <Panel position="top-center">
      <div
        role="status"
        className="flex items-center gap-2 rounded-2xl border border-surface-border bg-elevated px-3 py-1.5 text-sm text-ai-text"
      >
        {status.thinking ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Sparkles className="size-4" />
        )}
        <span>{status.text}</span>
      </div>
    </Panel>
  )
}
