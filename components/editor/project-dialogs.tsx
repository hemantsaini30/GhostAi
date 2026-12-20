import { EditorDialog } from "@/components/editor/editor-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import type { ProjectActions } from "@/hooks/use-project-actions"

const FORM_ID = "project-dialog-form"

const COPY = {
  create: { title: "Create Project", action: "Create Project" },
  rename: { title: "Rename Project", action: "Rename" },
  delete: { title: "Delete Project", action: "Delete" },
}

/** The create, rename and delete dialogs. One is open at a time. */
export function ProjectDialogs({
  dialog,
  isOpen,
  name,
  roomId,
  isLoading,
  error,
  setName,
  close,
  submit,
}: ProjectActions) {
  if (!dialog) return null

  const isDelete = dialog.type === "delete"
  const isCreate = dialog.type === "create"
  const { title, action } = COPY[dialog.type]
  const description = {
    create: "Name your new architecture workspace.",
    rename: `Current name: ${dialog.type === "rename" ? dialog.project.name : ""}`,
    delete: `Delete "${dialog.type === "delete" ? dialog.project.name : ""}"? This cannot be undone.`,
  }[dialog.type]

  return (
    <EditorDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) close()
      }}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="outline" onClick={close}>
            Cancel
          </Button>
          <Button
            type={isDelete ? "button" : "submit"}
            form={isDelete ? undefined : FORM_ID}
            onClick={isDelete ? () => submit() : undefined}
            variant={isDelete ? "destructive" : "default"}
            disabled={
              isLoading || (!isDelete && !name.trim()) || (isCreate && !roomId)
            }
          >
            {action}
          </Button>
        </>
      }
    >
      {!isDelete && (
        <form id={FORM_ID} onSubmit={submit} className="flex flex-col gap-2">
          <Input
            aria-label="Project name"
            placeholder="Project name"
            autoComplete="off"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          {dialog.type === "create" && (
            <p className="text-xs break-all text-copy-muted">
              Room ID:{" "}
              <span className="font-mono text-copy-secondary">
                {roomId || "your-project-room-id"}
              </span>
            </p>
          )}
        </form>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </EditorDialog>
  )
}
