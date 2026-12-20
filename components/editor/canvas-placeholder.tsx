import { Compass } from "lucide-react"

/** Faint grid with a brand glow at the top and an AI glow at the bottom. */
const BACKDROP = [
  "radial-gradient(ellipse 60% 45% at 50% 0%, color-mix(in srgb, var(--accent-primary) 10%, transparent), transparent)",
  "radial-gradient(ellipse 40% 45% at 90% 100%, color-mix(in srgb, var(--accent-ai) 14%, transparent), transparent)",
  "linear-gradient(color-mix(in srgb, var(--border-default) 30%, transparent) 1px, transparent 1px)",
  "linear-gradient(90deg, color-mix(in srgb, var(--border-default) 30%, transparent) 1px, transparent 1px)",
].join(", ")

/** Stands in for the canvas until it is built. */
export function CanvasPlaceholder() {
  return (
    <div
      className="flex h-full overflow-y-auto rounded-2xl border border-surface-border bg-base p-6 text-center"
      style={{
        backgroundImage: BACKDROP,
        backgroundSize: "100% 100%, 100% 100%, 48px 48px, 48px 48px",
      }}
    >
      <div className="m-auto flex max-w-sm flex-col items-center gap-4">
        <div className="flex size-14 items-center justify-center rounded-2xl border border-surface-border bg-surface">
          <Compass className="size-6 text-brand" />
        </div>
        <p className="text-xs font-medium tracking-[0.2em] text-copy-muted uppercase">
          Workspace shell
        </p>
        <h2 className="text-xl font-semibold text-balance text-copy-primary">
          Canvas and collaboration tooling land here next.
        </h2>
        <p className="text-sm leading-6 text-copy-muted">
          This room is ready for the shared architecture canvas, durable AI
          workflows, and real-time presence. For now, the shell is wired with
          project context and navigation only.
        </p>
      </div>
    </div>
  )
}
