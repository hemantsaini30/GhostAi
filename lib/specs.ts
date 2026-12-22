/** Spec metadata as returned by `GET /api/projects/[projectId]/specs`. */
export interface SpecSummary {
  id: string
  filename: string
  createdAt: string
}

export function specDownloadUrl(projectId: string, specId: string) {
  return `/api/projects/${projectId}/specs/${specId}/download`
}
