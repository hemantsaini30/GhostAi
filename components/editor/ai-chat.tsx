"use client"

import { Bot, Loader2, SendHorizontal } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useRealtimeRun } from "@trigger.dev/react-hooks"

import { useAiChatFeed } from "@/hooks/use-ai-chat-feed"
import { cn } from "@/lib/utils"

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
]

function formatTime(timestamp: number) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  })
}

interface AiChatProps {
  roomId: string
  isGenerating?: boolean
  statusText?: string | null
}

interface ActiveRun {
  runId: string
  publicToken: string
}

/**
 * The AI Architect chat. Messages are shared with everyone in the room through
 * the `ai-chat` feed. Submitting starts a design run; canvas changes arrive
 * through Liveblocks, not from here.
 */
export function AiChat({
  roomId,
  isGenerating = false,
  statusText = null,
}: AiChatProps) {
  const { messages, sendMessage, selfId } = useAiChatFeed()
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null)
  const { run, error: runError } = useRealtimeRun(activeRun?.runId, {
    accessToken: activeRun?.publicToken,
    enabled: Boolean(activeRun),
  })
  const runActive = activeRun !== null
  const finishedRunId = useRef<string | null>(null)

  // Finish the run: post the final AI message, then reset run state.
  useEffect(() => {
    if (!activeRun) return
    const failed = Boolean(runError)
    if (!failed && !run?.isCompleted) return
    if (finishedRunId.current === activeRun.runId) return
    finishedRunId.current = activeRun.runId
    const content = failed
      ? "Lost connection to the design run."
      : run?.isSuccess
        ? "Done. The design has been applied to the canvas."
        : "The design run failed. Try again."
    void sendMessage(content, "assistant")
      .catch(() => {})
      .finally(() => setActiveRun(null))
  }, [activeRun, run, runError, sendMessage])

  const [draft, setDraft] = useState("")
  const [sendError, setSendError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  const busy = isGenerating || runActive

  async function send() {
    const content = draft.trim()
    if (!content || busy || sending) return
    setSending(true)
    setSendError(null)
    try {
      await sendMessage(content)
      setDraft("")
      const response = await fetch("/api/ai/design", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: content, roomId, projectId: roomId }),
      })
      const data = (await response.json().catch(() => null)) as {
        runId?: string
        publicToken?: string
        error?: string
      } | null
      if (!response.ok || !data?.runId || !data.publicToken) {
        throw new Error(data?.error ?? "Could not start the design run.")
      }
      setActiveRun({ runId: data.runId, publicToken: data.publicToken })
    } catch (error) {
      const text =
        error instanceof Error ? error.message : "Message not sent. Try again."
      setSendError(text)
      await sendMessage(`Error: ${text}`, "assistant").catch(() => {})
    } finally {
      setSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void send()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter also confirms an input method's suggestion; leave that alone.
    if (event.key !== "Enter" || event.shiftKey) return
    if (event.nativeEvent.isComposing) return
    event.preventDefault()
    void send()
  }

  function pickPrompt(prompt: string) {
    setDraft(prompt)
    inputRef.current?.focus()
  }

  return (
    <div className="flex h-full flex-col gap-3">
      <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          // min-h-full, not h-full, so a short sidebar can scroll to all of it.
          <div className="flex min-h-full flex-col items-center justify-center gap-3 py-2 text-center">
            <Bot className="h-8 w-8 text-ai-text" />
            <p className="max-w-60 text-copy-muted">
              Describe a system and Ghost AI will help you architect it.
            </p>
            <ul className="flex flex-col items-center gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <li key={prompt}>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => pickPrompt(prompt)}
                    disabled={busy}
                    className="rounded-full bg-subtle text-ai-text hover:bg-elevated hover:text-ai-text dark:hover:bg-elevated"
                  >
                    {prompt}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ul aria-live="polite" className="flex flex-col gap-3">
            {messages.map((message) => {
              const mine = message.sender.id === selfId
              return (
                <li
                  key={message.id}
                  className={cn(
                    "flex max-w-[85%] flex-col gap-1",
                    mine ? "items-end self-end" : "items-start self-start"
                  )}
                >
                  <span className="text-xs text-copy-muted">
                    {mine ? "You" : message.sender.name} ·{" "}
                    <time dateTime={new Date(message.timestamp).toISOString()}>
                      {formatTime(message.timestamp)}
                    </time>
                  </span>
                  <p
                    className={cn(
                      "rounded-2xl px-3 py-2 wrap-anywhere whitespace-pre-wrap",
                      message.role === "user"
                        ? "border-2 border-brand/50 bg-accent-dim text-copy-primary"
                        : "border border-surface-border bg-elevated text-ai-text"
                    )}
                  >
                    {message.content}
                  </p>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {sendError && (
        <p role="alert" className="text-xs text-destructive">
          {sendError}
        </p>
      )}
      {busy && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-ai/30 bg-ai/15 px-3 py-2 text-xs text-ai-text"
        >
          <span className="size-2 shrink-0 animate-pulse rounded-full bg-ai" />
          <span className="min-w-0 truncate">
            {statusText ?? "Ghost AI is working…"}
          </span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <Textarea
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Message Ghost AI"
          disabled={busy}
          placeholder="Ask Ghost AI…"
          // Grows with its content, from 72px up to 160px.
          className="max-h-40 min-h-18 resize-none rounded-xl"
        />
        <Button
          type="submit"
          size="icon-lg"
          disabled={busy || sending || !draft.trim()}
          aria-label={busy ? "Ghost AI is working" : "Send message"}
          aria-busy={busy || sending}
          className="rounded-xl bg-ai text-white hover:bg-ai/80"
        >
          {busy || sending ? (
            <Loader2 className="animate-spin" />
          ) : (
            <SendHorizontal />
          )}
        </Button>
      </form>
    </div>
  )
}
