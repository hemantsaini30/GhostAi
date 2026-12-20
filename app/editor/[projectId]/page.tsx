import { Suspense } from "react"

async function RoomId({ params }: Pick<PageProps<"/editor/[projectId]">, "params">) {
  const { projectId } = await params

  return <p className="font-mono text-sm text-copy-muted">{projectId}</p>
}

/** Placeholder until the canvas workspace is built. */
export default function WorkspacePage({
  params,
}: PageProps<"/editor/[projectId]">) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-2 p-6">
      <h1 className="text-lg font-medium text-copy-primary">Workspace</h1>
      <Suspense>
        <RoomId params={params} />
      </Suspense>
    </div>
  )
}
