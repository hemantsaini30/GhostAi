import { EditorShell } from "@/components/editor/editor-shell"
import { getProjectLists } from "@/lib/project-data"

export default function EditorLayout({ children }: LayoutProps<"/editor">) {
  // Not awaited, so the editor renders while the sidebar lists stream in. The
  // fetch lives here because the sidebar is shared by every editor page.
  const projects = getProjectLists()

  return <EditorShell projects={projects}>{children}</EditorShell>
}
