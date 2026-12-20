import { MAX_PROJECT_ID_LENGTH, PROJECT_ID_PATTERN } from "@/lib/projects"

interface ProjectInput {
  /** Trimmed; empty when missing or blank. */
  name: string
  id?: string
}

/**
 * Reads a project's `name` and `id` from a JSON request body, both optional.
 * Returns `null` when the body is not a JSON object or a field is invalid. An
 * empty body counts as `{}`.
 */
export async function readProjectInput(
  request: Request
): Promise<ProjectInput | null> {
  const text = await request.text()
  let body: unknown

  try {
    body = text ? JSON.parse(text) : {}
  } catch {
    return null
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return null
  }

  const name = "name" in body ? body.name : undefined
  const id = "id" in body ? body.id : undefined

  if (name !== undefined && typeof name !== "string") return null

  if (
    id !== undefined &&
    (typeof id !== "string" ||
      id.length > MAX_PROJECT_ID_LENGTH ||
      !PROJECT_ID_PATTERN.test(id))
  ) {
    return null
  }

  return { name: name?.trim() ?? "", id }
}
