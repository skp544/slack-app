import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import { messageApi } from "@/api"
import { MESSAGES_PAGE_SIZE, SOCKET_EVENTS } from "@/lib/constants"
import { queryKeys } from "@/lib/query-keys"
import { emitWithAck } from "@/lib/socket"
import type { Message } from "@/types/api"

import { addMessageToCache, flattenMessages } from "../utils"

export function useMessages(channelId: string) {
  return useInfiniteQuery({
    queryKey: queryKeys.messages(channelId),
    queryFn: ({ pageParam }) =>
      messageApi.list(channelId, pageParam, MESSAGES_PAGE_SIZE),
    initialPageParam: 1,
    // A full page means there may be older messages
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === MESSAGES_PAGE_SIZE ? allPages.length + 1 : undefined,
    select: flattenMessages,
  })
}

/** Sends over the socket; the server saves it and broadcasts to the channel room. */
export function useSendMessage(channelId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (body: string) =>
      emitWithAck<Message>(SOCKET_EVENTS.NEW_MESSAGE, { channelId, body }),
    onSuccess: (message) => addMessageToCache(queryClient, message),
  })
}
