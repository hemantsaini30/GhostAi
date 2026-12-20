"use client"

import { Download } from "lucide-react"

import { EditorDialog } from "@/components/editor/editor-dialog"
import {
  CANVAS_TEMPLATES,
  type CanvasTemplate,
} from "@/components/editor/starter-templates"
import { TemplatePreview } from "@/components/editor/template-preview"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

interface StarterTemplatesModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onImport: (template: CanvasTemplate) => void
}

/** The starter template library. Importing one replaces the canvas. */
export function StarterTemplatesModal({
  open,
  onOpenChange,
  onImport,
}: StarterTemplatesModalProps) {
  function handleImport(template: CanvasTemplate) {
    onImport(template)
    onOpenChange(false)
  }

  return (
    <EditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Starter templates"
      description="Importing a template replaces everything on the canvas."
      className="sm:max-w-3xl"
    >
      {/* The padding keeps the card rings from being clipped. */}
      <ul className="grid max-h-[60dvh] min-w-0 gap-3 overflow-y-auto p-px sm:grid-cols-2">
        {CANVAS_TEMPLATES.map((template) => (
          <li key={template.id}>
            <Card className="h-full rounded-2xl bg-surface ring-surface-border">
              <CardContent>
                <TemplatePreview template={template} />
              </CardContent>
              <CardHeader className="flex-1 content-start">
                <CardTitle className="text-copy-primary">
                  {template.name}
                </CardTitle>
                <CardDescription className="text-copy-muted">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardFooter className="border-surface-border bg-transparent">
                <Button
                  className="w-full"
                  onClick={() => handleImport(template)}
                  aria-label={`Import ${template.name}`}
                >
                  <Download />
                  Import
                </Button>
              </CardFooter>
            </Card>
          </li>
        ))}
      </ul>
    </EditorDialog>
  )
}
