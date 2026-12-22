/** The file name a project's spec is shown and downloaded under. */
export function specFilename(projectName: string) {
  return `${projectName.replace(/[^\w.-]+/g, "-") || "spec"}-spec.md`
}
