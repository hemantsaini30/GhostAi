import { z } from "zod"

/** The Liveblocks feed that carries shared AI status messages for a room. */
export const AI_STATUS_FEED_ID = "ai-status-feed"

/**
 * Payload of a message in `ai-status-feed`. Kept generic (one optional line of
 * text) so design and spec generation can both publish through it.
 */
export const aiStatusPayloadSchema = z.object({
  text: z.string().optional(),
})

export type AiStatusPayload = z.infer<typeof aiStatusPayloadSchema>

/** Validates an incoming feed message. Returns null when it is malformed. */
export function parseAiStatusPayload(data: unknown): AiStatusPayload | null {
  const result = aiStatusPayloadSchema.safeParse(data)
  return result.success ? result.data : null
}

/** The Liveblocks feed that carries sidebar chat messages. Separate from `ai-status-feed`. */
export const AI_CHAT_FEED_ID = "ai-chat"

/** Payload of a message in `ai-chat`. */
export const chatMessageSchema = z.object({
  sender: z.object({
    id: z.string().min(1),
    name: z.string(),
    avatar: z.string().optional(),
  }),
  role: z.enum(["user", "assistant"]),
  content: z.string().min(1),
  /** Milliseconds since the epoch. */
  timestamp: z.number(),
})

export type ChatMessagePayload = z.infer<typeof chatMessageSchema>

/** Validates an incoming chat message. Returns null when it is malformed. */
export function parseChatMessage(data: unknown): ChatMessagePayload | null {
  const result = chatMessageSchema.safeParse(data)
  return result.success ? result.data : null
}

/** A chat message passed to spec generation as context. */
export const specChatMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string(),
})

/** Canvas and chat context for spec generation (request body and task payload). */
export const specInputSchema = z.object({
  chatHistory: z.array(specChatMessageSchema).max(200),
  nodes: z.array(z.record(z.string(), z.unknown())).max(500),
  edges: z.array(z.record(z.string(), z.unknown())).max(1000),
})

export type SpecInput = z.infer<typeof specInputSchema>
