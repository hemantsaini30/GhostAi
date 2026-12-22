"use client"

import { Download, Loader2 } from "lucide-react"
import { useEffect, useState } from "react"
import ReactMarkdown, { type Components } from "react-markdown"

import { EditorDialog } from "@/components/editor/editor-dialog"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { specDownloadUrl, type SpecSummary } from "@/lib/specs"

const MARKDOWN_COMPONENTS: Components = {
  h1: (p) => <h1 className="mt-4 mb-2 text-xl font-semibold" {...p} />,
  h2: (p) => <h2 className="mt-4 mb-2 text-lg font-semibold" {...p} />,
  h3: (p) => <h3 className="mt-3 mb-1 font-medium" {...p} />,
  p: (p) => <p className="my-2 leading-6 text-copy-secondary" {...p} />,
  ul: (p) => <ul className="my-2 list-disc pl-5 text-copy-secondary" {...p} />,
  ol: (p) => (
    <ol className="my-2 list-decimal pl-5 text-copy-secondary" {...p} />
  ),
  a: (p) => (
    <a className="text-brand underline" target="_blank" rel="noreferrer" {...p} />
  ),
  code: (p) => (
    <code
      className="rounded-md bg-subtle px-1 py-0.5 font-mono text-xs"
      {...p}
    />
  ),
  pre: (p) => (
    <pre
      className="my-2 overflow-x-auto rounded-xl border border-surface-border bg-base p-3 font-mono text-xs"
      {...p}
    />
  ),
  blockquote: (p) => (
    <blockquote
      className="my-2 border-l-2 border-surface-border pl-3 text-copy-muted"
      {...p}
    />
  ),
  table: (p) => (
    <div className="my-2 overflow-x-auto">
      <table className="w-full border-collapse text-left text-xs" {...p} />
    </div>
  ),
  th: (p) => (
    <th className="border border-surface-border px-2 py-1 font-medium" {...p} />
  ),
  td: (p) => <td className="border border-surface-border px-2 py-1" {...p} />,
}

interface SpecPreviewDialogProps {
  projectId: string
  spec: SpecSummary | null
  onClose: () => void
}

/**
 * Previews one spec as Markdown. The content is fetched when the dialog opens
 * and is dropped when it closes (the parent clears `spec`).
 */
export function SpecPreviewDialog({
  projectId,
  spec,
  onClose,
}: SpecPreviewDialogProps) {
  const [loaded, setLoaded] = useState<{
    id: string
    content: string | null
  } | null>(null)
  const specId = spec?.id

  useEffect(() => {
    if (!specId) return
    const controller = new AbortController()
    fetch(specDownloadUrl(projectId, specId), { signal: controller.signal })
      .then((res) => (res.ok ? res.text() : null))
      .then((content) => setLoaded({ id: specId, content }))
      .catch((error: unknown) => {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setLoaded({ id: specId, content: null })
        }
      })
    return () => controller.abort()
  }, [projectId, specId])

  const current = loaded && loaded.id === specId ? loaded : null

  return (
    <EditorDialog
      open={spec !== null}
      onOpenChange={(open) => {
        if (!open) {
          setLoaded(null)
          onClose()
        }
      }}
      title={spec?.filename ?? "Spec"}
      description={spec ? new Date(spec.createdAt).toLocaleString() : undefined}
      className="sm:max-w-3xl"
      footer={
        spec && (
          <Button
            variant="outline"
            nativeButton={false}
            render={<a href={specDownloadUrl(projectId, spec.id)} download />}
          >
            <Download />
            Download
          </Button>
        )
      }
    >
      <ScrollArea className="h-[60vh] rounded-2xl border border-surface-border bg-surface">
        <div className="p-4 text-sm text-copy-primary">
          {!current ? (
            <div className="flex items-center gap-2 text-copy-muted">
              <Loader2 className="size-4 animate-spin" />
              Loading spec…
            </div>
          ) : current.content === null ? (
            <p className="text-state-error">Could not load the spec.</p>
          ) : (
            <ReactMarkdown components={MARKDOWN_COMPONENTS}>
              {current.content}
            </ReactMarkdown>
          )}
        </div>
      </ScrollArea>
    </EditorDialog>
  )
}
