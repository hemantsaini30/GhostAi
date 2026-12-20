export interface Project {
  id: string
  name: string
  /** False for projects shared with the user as a collaborator. */
  isOwner: boolean
}

export interface ProjectLists {
  owned: Project[]
  shared: Project[]
}

/** Longest project ID the API accepts. It doubles as the Liveblocks room ID. */
export const MAX_PROJECT_ID_LENGTH = 64

/** Lowercase letters and digits in hyphen-separated groups. */
export const PROJECT_ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/

/** Lowercase, hyphen-separated form of a project name. */
export function slugify(name: string) {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

/** Short random suffix that keeps IDs for equal names apart. */
export function createIdSuffix() {
  return Math.random().toString(36).slice(2, 8).padEnd(6, "0")
}

/** The ID for a new project, or "" if the name has no letter or digit. */
export function createProjectId(name: string, suffix: string) {
  const slug = slugify(name).slice(0, 48).replace(/-+$/, "")
  return slug ? `${slug}-${suffix}` : ""
}
