"use client"

import {
  useCreateFeed,
  useCreateFeedMessage,
  useFeedMessages,
  useFeeds,
  useSelf,
} from "@liveblocks/react"
import { useCallback, useEffect, useMemo, useRef } from "react"

import {
  AI_CHAT_FEED_ID,
  parseChatMessage,
  type ChatMessagePayload,
} from "@/types/tasks"

export interface FeedChatMessage extends ChatMessagePayload {
  id: string
}

/**
 * Room-scoped chat on the `ai-chat` feed: ordered, validated messages and a
 * `sendMessage` that rejects when sending fails. Creates the feed if missing.
 */
export function useAiChatFeed() {
  const self = useSelf((me) => ({ id: me.id, info: me.info }), (a, b) =>
    a?.id === b?.id && a?.info?.name === b?.info?.name
  )
  const { feeds, isLoading, error } = useFeeds()
  const createFeed = useCreateFeed()
  const createMessage = useCreateFeedMessage()
  const requested = useRef(false)
  const feedExists = feeds?.some((feed) => feed.feedId === AI_CHAT_FEED_ID)

  useEffect(() => {
    if (isLoading || error || feedExists || requested.current) return
    requested.current = true
    createFeed(AI_CHAT_FEED_ID).catch(() => {})
  }, [isLoading, error, feedExists, createFeed])

  const { messages: raw } = useFeedMessages(AI_CHAT_FEED_ID)

  const messages = useMemo<FeedChatMessage[]>(() => {
    const valid: FeedChatMessage[] = []
    for (const message of raw ?? []) {
      const payload = parseChatMessage(message.data)
      if (payload) valid.push({ ...payload, id: message.id })
    }
    return valid.sort((a, b) => a.timestamp - b.timestamp)
  }, [raw])

  const sendMessage = useCallback(
    async (content: string, role: "user" | "assistant" = "user") => {
      if (!self) throw new Error("Not connected to the room.")
      if (!feedExists) await createFeed(AI_CHAT_FEED_ID).catch(() => {})
      const payload: ChatMessagePayload = {
        sender:
          role === "assistant"
            ? { id: "ghost-ai", name: "Ghost AI" }
            : {
                id: self.id,
                name: self.info?.name ?? "Unknown",
                avatar: self.info?.avatar,
              },
        role,
        content,
        timestamp: Date.now(),
      }
      await createMessage(AI_CHAT_FEED_ID, payload)
    },
    [self, feedExists, createFeed, createMessage]
  )

  return { messages, sendMessage, selfId: self?.id ?? null }
}
