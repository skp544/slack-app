import type { InfiniteData, QueryClient } from "@tanstack/react-query"

import { queryKeys } from "@/lib/query-keys"
import type { Message, User, Workspace } from "@/types/api"

type MessagePages = InfiniteData<Message[], number>

/**
 * Adds a new message to the newest page of a channel's cached messages.
 * Ignores duplicates: the sender gets the message twice (the ack and the
 * room broadcast), and offset pagination can repeat items across pages.
 */
export function addMessageToCache(queryClient: QueryClient, message: Message) {
  queryClient.setQueryData<MessagePages>(
    queryKeys.messages(message.channelId),
    (old) => {
      // Channel never opened: nothing cached, it will be fetched fresh later
      if (!old) return old

      if (old.pages.some((page) => page.some((m) => m._id === message._id))) {
        return old
      }

      const [newest = [], ...rest] = old.pages

      // Pages are newest-first, so the new message goes to the front
      return { ...old, pages: [[message, ...newest], ...rest] }
    }
  )
}

/** Cached pages (newest first) -> one chronological, de-duplicated list. */
export function flattenMessages(data: MessagePages): Message[] {
  const seen = new Set<string>()
  const ordered: Message[] = []

  for (const page of [...data.pages].reverse()) {
    for (const message of [...page].reverse()) {
      if (seen.has(message._id)) continue
      seen.add(message._id)
      ordered.push(message)
    }
  }

  return ordered
}

export const getSenderId = (message: Message) =>
  typeof message.senderId === "string" ? message.senderId : message.senderId._id

/**
 * REST messages come with the sender populated, socket messages only carry the
 * id, so fall back to the workspace's member list.
 */
export function resolveSender(
  message: Message,
  workspace: Workspace | undefined
): Pick<User, "_id" | "username" | "avatar"> {
  if (typeof message.senderId !== "string") return message.senderId

  const member = workspace?.members.find(
    (m) => typeof m.memberId !== "string" && m.memberId._id === message.senderId
  )

  return member && typeof member.memberId !== "string"
    ? member.memberId
    : { _id: message.senderId, username: "Unknown user" }
}
