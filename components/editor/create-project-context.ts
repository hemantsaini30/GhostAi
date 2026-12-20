import { createContext, useContext } from "react"

/** Lets editor pages open the Create Project dialog owned by EditorShell. */
export const CreateProjectContext = createContext<(() => void) | null>(null)

export function useCreateProject() {
  const openCreate = useContext(CreateProjectContext)
  if (!openCreate) {
    throw new Error("useCreateProject must be used inside EditorShell")
  }
  return openCreate
}
