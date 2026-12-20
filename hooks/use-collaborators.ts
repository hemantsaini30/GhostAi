"use client"

import { useCallback, useEffect, useState } from "react"

import type { Collaborator } from "@/lib/collaborators"

const FAILED = "Something went wrong. Please try again."

/** Sends a request and throws with the API's message if it fails. */
async function request(url: string, init?: RequestInit) {
  const response = await fetch(url, init)
  if (response.ok) return response

  const body = await response.json().catch(() => null)
  throw new Error(body?.error ?? FAILED)
}

/** A project's collaborator list, with inviting and removing. */
export function useCollaborators(projectId: string) {
  const url = `/api/projects/${projectId}/collaborators`
  // Null until the first load finishes.
  const [collaborators, setCollaborators] = useState<Collaborator[] | null>(null)
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState("")

  const load = useCallback(async () => {
    const response = await request(url)
    const body: { collaborators: Collaborator[] } = await response.json()
    return body.collaborators
  }, [url])

  useEffect(() => {
    load().then(setCollaborators, () =>
      setError("Could not load collaborators.")
    )
  }, [load])

  /** Makes a change, then reloads. Returns whether the change succeeded. */
  async function change(changeUrl: string, init: RequestInit) {
    setIsBusy(true)
    setError("")
    try {
      await request(changeUrl, init)
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : FAILED)
      setIsBusy(false)
      return false
    }

    try {
      setCollaborators(await load())
    } catch {
      setError("Saved, but the list could not be reloaded.")
    }
    setIsBusy(false)
    return true
  }

  return {
    collaborators,
    isBusy,
    error,
    invite: (email: string) =>
      change(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      }),
    remove: (id: string) => change(`${url}/${id}`, { method: "DELETE" }),
  }
}
