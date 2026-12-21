import { Download, FileText, Sparkles } from "lucide-react"

import { Button } from "@/components/ui/button"

/** The Specs tab. Static for now: nothing is generated or downloaded. */
export function AiSpecs() {
  return (
    <div className="flex flex-col gap-3">
      <Button size="lg" className="w-full bg-ai text-white hover:bg-ai/80">
        <Sparkles />
        Generate Spec
      </Button>

      <article className="flex gap-3 rounded-2xl border border-surface-border bg-elevated p-3">
        <FileText className="h-5 w-5 shrink-0 text-ai-text" />
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h3 className="font-medium text-copy-primary">
            E-commerce Backend Spec
          </h3>
          <p className="line-clamp-3 text-xs leading-5 text-copy-muted">
            An API gateway routes requests to catalog, cart, order and payment
            services, each with its own database. Orders are processed through
            an event queue.
          </p>
        </div>
        <Button
          variant="ghost"
          size="icon-sm"
          disabled
          aria-label="Download E-commerce Backend Spec"
        >
          <Download />
        </Button>
      </article>
    </div>
  )
}
