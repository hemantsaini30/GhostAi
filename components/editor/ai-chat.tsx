"use client"

import { Bot, SendHorizontal } from "lucide-react"
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"

interface ChatMessage {
  id: string
  role: "user" | "assistant"
  content: string
}

const STARTER_PROMPTS = [
  "Design an e-commerce backend",
  "Create a chat app architecture",
  "Build a CI/CD pipeline",
]

/**
 * The AI Architect chat. UI only: sent messages stay in local state and
 * nothing replies yet.
 */
export function AiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [draft, setDraft] = useState("")
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  // Keep the newest message in view.
  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages])

  function send() {
    const content = draft.trim()
    if (!content) return
    setMessages((current) => [
      ...current,
      { id: crypto.randomUUID(), role: "user", content },
    ])
    setDraft("")
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    send()
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    // Enter also confirms an input method's suggestion; leave that alone.
    if (event.key !== "Enter" || event.shiftKey) return
    if (event.nativeEvent.isComposing) return
    event.preventDefault()
    send()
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
                    className="rounded-full bg-subtle text-ai-text hover:bg-elevated hover:text-ai-text dark:hover:bg-elevated"
                  >
                    {prompt}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ul aria-live="polite" className="flex flex-col gap-2">
            {messages.map((message) => (
              <li
                key={message.id}
                className={cn(
                  "max-w-[85%] rounded-2xl px-3 py-2 wrap-anywhere whitespace-pre-wrap",
                  message.role === "user"
                    ? "self-end border-2 border-brand/50 bg-accent-dim text-copy-primary"
                    : "self-start border border-surface-border bg-elevated text-ai-text"
                )}
              >
                {message.content}
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleSubmit} className="flex items-end gap-2">
        <Textarea
          ref={inputRef}
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={handleKeyDown}
          aria-label="Message Ghost AI"
          placeholder="Ask Ghost AI…"
          // Grows with its content, from 72px up to 160px.
          className="max-h-40 min-h-18 resize-none rounded-xl"
        />
        <Button
          type="submit"
          size="icon-lg"
          disabled={!draft.trim()}
          aria-label="Send message"
          className="rounded-xl bg-ai text-white hover:bg-ai/80"
        >
          <SendHorizontal />
        </Button>
      </form>
    </div>
  )
}
