import type { Message } from "@/types/api"

import { apiClient, unwrap } from "./client"

export const messageApi = {
  /** Newest first. Page 1 is the latest `limit` messages. */
  list: (channelId: string, page: number, limit: number) =>
    unwrap<Message[]>(
      apiClient.get(`/messages/${channelId}`, { params: { page, limit } })
    ),
}
