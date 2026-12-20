export interface Collaborator {
  id: string
  email: string
  /** From Clerk. Null when no user has this email, or they have no name. */
  name: string | null
  imageUrl: string | null
}

/** Longest email address allowed by SMTP. */
const MAX_EMAIL_LENGTH = 254

/** The lowercased email, or null if the value is not an email address. */
export function normalizeEmail(value: unknown) {
  if (typeof value !== "string") return null

  const email = value.trim().toLowerCase()
  const isValid =
    email.length <= MAX_EMAIL_LENGTH && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

  return isValid ? email : null
}
