"use client"

import { Check, Link2, UserRound, X } from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"

import { EditorDialog } from "@/components/editor/editor-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useCollaborators } from "@/hooks/use-collaborators"
import type { Collaborator } from "@/lib/collaborators"
import type { Project } from "@/lib/projects"

/** How long the copy button reads "Copied!". */
const COPIED_MS = 2000

function CopyLinkButton({ projectId }: { projectId: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle")

  useEffect(() => {
    if (status === "idle") return
    const timer = setTimeout(() => setStatus("idle"), COPIED_MS)
    return () => clearTimeout(timer)
  }, [status])

  async function copy() {
    try {
      await navigator.clipboard.writeText(
        `${window.location.origin}/editor/${projectId}`
      )
      setStatus("copied")
    } catch {
      setStatus("failed")
    }
  }

  const Icon = status === "copied" ? Check : Link2

  return (
    <Button variant="outline" onClick={copy} aria-live="polite">
      <Icon />
      {{ idle: "Copy link", copied: "Copied!", failed: "Copy failed" }[status]}
    </Button>
  )
}

function InviteForm({
  onInvite,
  isBusy,
}: {
  onInvite: (email: string) => Promise<boolean>
  isBusy: boolean
}) {
  const [email, setEmail] = useState("")

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isBusy || !email.trim()) return
    if (await onInvite(email.trim())) setEmail("")
  }

  return (
    <form onSubmit={submit} className="flex gap-2">
      <Input
        type="email"
        aria-label="Collaborator email"
        placeholder="name@example.com"
        autoComplete="off"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button type="submit" disabled={isBusy || !email.trim()}>
        Invite
      </Button>
    </form>
  )
}

interface CollaboratorRowProps {
  collaborator: Collaborator
  /** Absent for read-only viewers. */
  onRemove?: () => void
  isBusy: boolean
}

function CollaboratorRow({
  collaborator: { email, name, imageUrl },
  onRemove,
  isBusy,
}: CollaboratorRowProps) {
  return (
    <li className="flex items-center gap-3">
      {imageUrl ? (
        // A small avatar Clerk already serves; next/image adds nothing here.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt="" className="size-8 shrink-0 rounded-full" />
      ) : (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-subtle text-copy-muted">
          <UserRound className="size-4" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm text-copy-primary">{name ?? email}</p>
        {name && <p className="truncate text-xs text-copy-muted">{email}</p>}
      </div>
      {onRemove && (
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={onRemove}
          disabled={isBusy}
          aria-label={`Remove ${email}`}
        >
          <X />
        </Button>
      )}
    </li>
  )
}

/** The dialog's body. Mounted only while open, so each opening reloads. */
function ShareAccess({ project }: { project: Project }) {
  const { collaborators, isBusy, error, invite, remove } = useCollaborators(
    project.id
  )

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {project.isOwner && <InviteForm onInvite={invite} isBusy={isBusy} />}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-medium text-copy-muted">Collaborators</h3>
        {collaborators === null ? (
          !error && <p className="text-sm text-copy-muted">Loading…</p>
        ) : collaborators.length === 0 ? (
          <p className="text-sm text-copy-muted">No collaborators yet</p>
        ) : (
          <ul className="flex max-h-64 flex-col gap-3 overflow-y-auto">
            {collaborators.map((collaborator) => (
              <CollaboratorRow
                key={collaborator.id}
                collaborator={collaborator}
                isBusy={isBusy}
                onRemove={
                  project.isOwner
                    ? () => remove(collaborator.id)
                    : undefined
                }
              />
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

interface ShareDialogProps {
  project: Project
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ShareDialog({ project, open, onOpenChange }: ShareDialogProps) {
  return (
    <EditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Share project"
      description={
        project.isOwner
          ? `Invite people to work on "${project.name}".`
          : `People with access to "${project.name}". Only the owner can change this.`
      }
      footer={
        project.isOwner && <CopyLinkButton projectId={project.id} />
      }
    >
      <ShareAccess key={project.id} project={project} />
    </EditorDialog>
  )
}
