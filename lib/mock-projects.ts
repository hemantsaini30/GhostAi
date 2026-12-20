import type { Project } from "@/lib/projects"

/** Placeholder data until projects are persisted. */
export const MOCK_PROJECTS: Project[] = [
  { id: "1", name: "E-commerce Platform", slug: "e-commerce-platform", isOwner: true },
  { id: "2", name: "Chat Service", slug: "chat-service", isOwner: true },
  { id: "3", name: "Analytics Pipeline", slug: "analytics-pipeline", isOwner: false },
]
