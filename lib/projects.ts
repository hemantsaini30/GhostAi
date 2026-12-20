export interface Project {
  id: string
  name: string
  slug: string
  /** False for projects shared with the user as a collaborator. */
  isOwner: boolean
}

/** Lowercase, hyphen-separated form of a project name. */
export function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}
