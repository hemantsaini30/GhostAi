"use client"

import { Download, FileText, Loader2, Sparkles } from "lucide-react"
import { useRoom } from "@liveblocks/react"
import { useRealtimeRun } from "@trigger.dev/react-hooks"
import { useCallback, useEffect, useState } from "react"

import { SpecPreviewDialog } from "@/components/editor/spec-preview-dialog"
import { Button } from "@/components/ui/button"
import { useAiChatFeed } from "@/hooks/use-ai-chat-feed"
import { specDownloadUrl, type SpecSummary } from "@/lib/specs"

interface AiSpecsProps {
  /** The project ID, which is also the room ID. */
  projectId: string
}

/** Flow items are stored as an array or a record by ID, depending on version. */
function toList(value: unknown): Record<string, unknown>[] {
  if (Array.isArray(value)) return value as Record<string, unknown>[]
  if (value instanceof Map) {
    return [...value.values()] as Record<string, unknown>[]
  }
  if (value && typeof value === "object") {
    return Object.values(value) as Record<string, unknown>[]
  }
  return []
}

interface ActiveRun {
  runId: string
  token: string
}

/** The Specs tab: the project's generated specs, with preview and download. */
export function AiSpecs({ projectId }: AiSpecsProps) {
  const [specs, setSpecs] = useState<SpecSummary[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [selected, setSelected] = useState<SpecSummary | null>(null)
  const [activeRun, setActiveRun] = useState<ActiveRun | null>(null)
  const [startError, setStartError] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const room = useRoom()
  const { messages } = useAiChatFeed()

  const loadSpecs = useCallback(
    (signal?: AbortSignal) =>
      fetch(`/api/projects/${projectId}/specs`, { signal })
        .then((res) => {
          if (!res.ok) throw new Error("Request failed")
          return res.json() as Promise<{ specs: SpecSummary[] }>
        })
        .then((data) => {
          setSpecs(data.specs)
          setFailed(false)
        })
        .catch((error: unknown) => {
          if (!(error instanceof DOMException && error.name === "AbortError")) {
            setFailed(true)
          }
        }),
    [projectId]
  )

  useEffect(() => {
    const controller = new AbortController()
    void loadSpecs(controller.signal)
    return () => controller.abort()
  }, [loadSpecs])

  const { run, error: runError } = useRealtimeRun(activeRun?.runId, {
    accessToken: activeRun?.token,
    enabled: Boolean(activeRun),
  })
  const runStatus = run?.metadata?.status
  const generating = starting || (activeRun !== null && !run?.isCompleted && !runError)

  // When the run ends, show the new spec or the failure.
  useEffect(() => {
    if (!activeRun || !(run?.isCompleted || runError)) return
    if (run?.isSuccess) void loadSpecs()
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacts to the external run ending
    else setStartError("Spec generation failed.")
    setActiveRun(null)
  }, [activeRun, run?.isCompleted, run?.isSuccess, runError, loadSpecs])

  async function generate() {
    setStartError(null)
    setStarting(true)
    try {
      const { root } = await room.getStorage()
      const flow = (
        root.get("flow") as { toImmutable?: () => unknown } | undefined
      )?.toImmutable?.() as Record<string, unknown> | undefined
      const res = await fetch("/api/ai/spec", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          roomId: projectId,
          chatHistory: messages.map(({ role, content }) => ({ role, content })),
          nodes: toList(flow?.nodes),
          edges: toList(flow?.edges),
        }),
      })
      if (!res.ok) throw new Error("Could not start spec generation.")
      const { runId } = (await res.json()) as { runId: string }
      const tokenRes = await fetch("/api/ai/spec/token", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ runId }),
      })
      if (!tokenRes.ok) throw new Error("Could not track spec generation.")
      const { token } = (await tokenRes.json()) as { token: string }
      setActiveRun({ runId, token })
    } catch (error) {
      setStartError(
        error instanceof Error ? error.message : "Could not generate the spec."
      )
    } finally {
      setStarting(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <Button
        size="lg"
        className="w-full bg-ai text-white hover:bg-ai/80"
        disabled={generating}
        onClick={() => void generate()}
      >
        {generating ? <Loader2 className="animate-spin" /> : <Sparkles />}
        {generating
          ? typeof runStatus === "string"
            ? `${runStatus[0].toUpperCase()}${runStatus.slice(1)}…`
            : "Generating…"
          : "Generate Spec"}
      </Button>
      {startError && <p className="text-xs text-state-error">{startError}</p>}

      {failed ? (
        <p className="text-xs text-state-error">Could not load specs.</p>
      ) : specs === null ? (
        <div className="flex items-center gap-2 text-xs text-copy-muted">
          <Loader2 className="size-4 animate-spin" />
          Loading specs…
        </div>
      ) : specs.length === 0 ? (
        <p className="text-xs text-copy-muted">No specs yet.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {specs.map((spec) => (
            <li
              key={spec.id}
              className="flex items-center gap-1 rounded-2xl border border-surface-border bg-elevated p-1 pr-2"
            >
              <button
                type="button"
                onClick={() => setSelected(spec)}
                className="flex min-w-0 flex-1 items-center gap-3 rounded-xl p-2 text-left hover:bg-subtle"
              >
                <FileText className="h-5 w-5 shrink-0 text-ai-text" />
                <span className="flex min-w-0 flex-col">
                  <span className="truncate text-sm font-medium text-copy-primary">
                    {spec.filename}
                  </span>
                  <span className="text-xs text-copy-muted">
                    {new Date(spec.createdAt).toLocaleString()}
                  </span>
                </span>
              </button>
              <Button
                variant="ghost"
                size="icon-sm"
                nativeButton={false}
                render={<a href={specDownloadUrl(projectId, spec.id)} download />}
                aria-label={`Download ${spec.filename}`}
              >
                <Download />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <SpecPreviewDialog
        projectId={projectId}
        spec={selected}
        onClose={() => setSelected(null)}
      />
    </div>
  )
}
