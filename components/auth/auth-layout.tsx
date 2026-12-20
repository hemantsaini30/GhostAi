import type { ReactNode } from "react"
import { Ghost } from "lucide-react"

const FEATURES = [
  "Describe a system in plain English and get an architecture.",
  "Refine it with your team on a shared, real-time canvas.",
  "Turn the finished design into a Markdown technical spec.",
]

interface AuthLayoutProps {
  children: ReactNode
}

/** Frame for the sign-in and sign-up pages. Small screens show the form only. */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-dvh bg-base lg:grid-cols-2">
      <section className="hidden flex-col justify-center border-r border-surface-border bg-surface px-16 lg:flex">
        <div className="flex max-w-md flex-col gap-6">
          <div className="flex items-center gap-2 text-copy-primary">
            <Ghost className="h-5 w-5 text-brand" />
            <span className="text-sm font-semibold">Ghost AI</span>
          </div>
          <h1 className="text-2xl font-semibold text-copy-primary">
            Design systems together, from a single prompt.
          </h1>
          <ul className="flex flex-col gap-3 text-sm text-copy-secondary">
            {FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </div>
      </section>
      <div className="flex items-center justify-center p-4">{children}</div>
    </main>
  )
}
