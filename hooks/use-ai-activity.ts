"use client"

import {
  shallow,
  useCreateFeed,
  useFeedMessages,
  useFeeds,
  useOthers,
  useSelf,
} from "@liveblocks/react"
import { useEffect, useRef } from "react"

import { AI_STATUS_FEED_ID, parseAiStatusPayload } from "@/types/tasks"

interface AiActivity {
  /** True while any participant (the AI agent included) is `thinking`. */
  isGenerating: boolean
  /** Text of the most recent valid `ai-status-feed` message, if any. */
  statusText: string | null
}

/**
 * Shared AI activity for the room: generation state comes from presence
 * (`thinking`), the status line from the latest `ai-status-feed` message.
 * Creates the feed when the room does not have it yet.
 */
export function useAiActivity(): AiActivity {
  const othersThinking = useOthers(
    (others) => others.some((other) => other.presence.thinking),
    shallow
  )
  const selfThinking = useSelf((me) => me.presence.thinking, shallow)

  const { feeds, isLoading: feedsLoading, error: feedsError } = useFeeds()
  const createFeed = useCreateFeed()
  const hasRequestedFeed = useRef(false)
  const feedExists = feeds?.some((feed) => feed.feedId === AI_STATUS_FEED_ID)

  useEffect(() => {
    if (feedsLoading || feedsError || feedExists || hasRequestedFeed.current) {
      return
    }
    hasRequestedFeed.current = true
    // Another participant may create it first; that is fine.
    createFeed(AI_STATUS_FEED_ID).catch(() => {})
  }, [feedsLoading, feedsError, feedExists, createFeed])

  const { messages } = useFeedMessages(AI_STATUS_FEED_ID)

  let statusText: string | null = null
  let latest = -Infinity
  for (const message of messages ?? []) {
    if (message.createdAt < latest) continue
    const payload = parseAiStatusPayload(message.data)
    if (!payload) continue // Invalid messages are never displayed.
    latest = message.createdAt
    statusText = payload.text?.trim() || null
  }

  return {
    isGenerating: Boolean(othersThinking || selfThinking),
    statusText,
  }
}
