import { Lock } from "lucide-react"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

/** Shown for projects that are missing or not shared with the user. */
export function AccessDenied() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-base p-6 text-center">
      <Lock className="h-8 w-8 text-copy-muted" />
      <div className="flex flex-col gap-2">
        <h1 className="text-xl font-semibold text-copy-primary">
          Access denied
        </h1>
        <p className="text-sm text-copy-muted">
          This project does not exist, or you do not have access to it.
        </p>
      </div>
      <Link href="/editor" className={buttonVariants({ size: "lg" })}>
        Back to editor
      </Link>
    </main>
  )
}
