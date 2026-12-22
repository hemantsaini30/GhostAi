import { put } from "@vercel/blob"

import { prisma } from "./prisma"

/**
 * Uploads a generated spec to Vercel Blob (private) and records its URL in
 * `ProjectSpec`. Prisma holds metadata only; the Markdown lives in Blob.
 */
export async function saveProjectSpec(projectId: string, content: string) {
  const blob = await put(`projects/${projectId}/spec.md`, content, {
    access: "private",
    contentType: "text/markdown; charset=utf-8",
    addRandomSuffix: true,
  })

  return prisma.projectSpec.create({
    data: { projectId, filePath: blob.url },
    select: { id: true, createdAt: true },
  })
}
