import { redirect } from "next/navigation"
import { Suspense } from "react"

import { AccessDenied } from "@/components/editor/access-denied"
import { Canvas } from "@/components/editor/canvas"
import { EditorShell } from "@/components/editor/editor-shell"
import { WorkspaceRoom } from "@/components/editor/workspace-room"
import { SIGN_IN_URL } from "@/lib/auth-routes"
import { getAccessibleProject, getClerkIdentity } from "@/lib/project-access"
import { getProjectLists } from "@/lib/project-data"

async function Workspace({
  params,
}: Pick<PageProps<"/editor/[roomId]">, "params">) {
  const identity = await getClerkIdentity()
  if (!identity) redirect(SIGN_IN_URL)

  const { roomId } = await params
  const project = await getAccessibleProject(roomId, identity)
  if (!project) return <AccessDenied />

  return (
    <WorkspaceRoom roomId={project.id}>
      <EditorShell projects={getProjectLists()} activeProject={project}>
        <Canvas roomId={project.id} />
      </EditorShell>
    </WorkspaceRoom>
  )
}

export default function WorkspacePage({
  params,
}: PageProps<"/editor/[roomId]">) {
  // Nothing of the workspace renders until access has been checked.
  return (
    <Suspense fallback={<div className="h-dvh bg-base" />}>
      <Workspace params={params} />
    </Suspense>
  )
}
