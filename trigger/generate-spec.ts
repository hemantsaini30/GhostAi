import { createGoogleGenerativeAI } from "@ai-sdk/google"
import { logger, metadata, task } from "@trigger.dev/sdk"
import { generateText } from "ai"
import { z } from "zod"

import { saveProjectSpec } from "../lib/spec-storage"
import { specInputSchema } from "../types/tasks"

const MODEL = "gemini-3.5-flash-lite"

const payloadSchema = specInputSchema.extend({
  projectId: z.string().min(1),
  roomId: z.string().min(1),
})

export type GenerateSpecPayload = z.infer<typeof payloadSchema>

const SYSTEM_PROMPT = `You are Ghost AI, a senior software architect. Write a technical specification in Markdown for the system described by a canvas diagram (nodes and edges) and the design conversation.

Use these sections, skipping any that do not apply:
# <System name>
## Overview
## Architecture (components, their responsibilities and shapes/roles)
## Data Flow (follow the edges, name protocols from edge labels)
## Data Storage
## APIs and Interfaces
## Scalability and Reliability
## Security
## Open Questions

Rules:
- Base everything on the canvas and chat. Do not invent components that are not there; put assumptions under Open Questions.
- Output plain Markdown only, with no code fence around the whole document and no preamble.`

/** Generates a Markdown technical spec from the canvas and chat, and stores it. */
export const generateSpec = task({
  id: "generate-spec",
  retry: { maxAttempts: 2 },
  run: async (rawPayload: GenerateSpecPayload) => {
    const payload = payloadSchema.parse(rawPayload)
    const apiKey = process.env.GOOGLE_AI_API_KEY
    if (!apiKey) throw new Error("GOOGLE_AI_API_KEY is not set")

    try {
      metadata.set("status", "reading")
      logger.log("Generating spec", {
        projectId: payload.projectId,
        nodes: payload.nodes.length,
        edges: payload.edges.length,
      })

      const context = JSON.stringify({
        nodes: payload.nodes.map((node) => {
          const data = (node.data ?? {}) as Record<string, unknown>
          return { id: node.id, label: data.label, shape: data.shape }
        }),
        edges: payload.edges.map((edge) => {
          const data = (edge.data ?? {}) as Record<string, unknown>
          return {
            source: edge.source,
            target: edge.target,
            label: data.label,
          }
        }),
      })
      const chat = payload.chatHistory
        .map((message) => `${message.role}: ${message.content}`)
        .join("\n")

      metadata.set("status", "generating")
      const google = createGoogleGenerativeAI({ apiKey })
      const { text } = await generateText({
        model: google(MODEL),
        system: SYSTEM_PROMPT,
        prompt: `Canvas:\n${context}\n\nChat history:\n${chat || "(none)"}`,
      })

      metadata.set("status", "saving")
      const spec = await saveProjectSpec(payload.projectId, text)

      metadata.set("status", "complete")
      return { content: text, specId: spec.id }
    } catch (error) {
      logger.error("Spec generation failed", { error: String(error) })
      metadata.set("status", "failed")
      throw error
    }
  },
})
