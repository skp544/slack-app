import type { Channel, Message } from "@/types/api"

import { apiClient, unwrap } from "./client"

/** `GET /channels/:id` also returns the channel's latest messages. */
export type ChannelWithMessages = Channel & { messages: Message[] }

export const channelApi = {
  getById: (channelId: string) =>
    unwrap<ChannelWithMessages>(apiClient.get(`/channels/${channelId}`)),
}
