import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef } from "react"

import { SOCKET_EVENTS } from "@/lib/constants"
import { emitWithAck, socket } from "@/lib/socket"
import { useAuthStore } from "@/stores/auth.store"
import { useChatStore } from "@/stores/chat.store"
import { useSocketStore } from "@/stores/socket.store"
import type { Message } from "@/types/api"

import { addMessageToCache, getSenderId } from "../utils"

/** Opens the socket while signed in and mirrors its state into the store. */
export function useSocketConnection() {
  const token = useAuthStore((s) => s.token)
  const logout = useAuthStore((s) => s.logout)
  const setStatus = useSocketStore((s) => s.setStatus)

  useEffect(() => {
    if (!token) return

    const onConnect = () => setStatus("connected")
    const onDisconnect = () => setStatus("disconnected")
    const onError = (err: Error & { data?: { statusCode?: number } }) => {
      setStatus("error", err.message)
      // The server rejects the handshake with a 401 for bad/expired tokens
      if (err.data?.statusCode === 401) logout()
    }

    socket.on("connect", onConnect)
    socket.on("disconnect", onDisconnect)
    socket.on("connect_error", onError)

    setStatus("connecting")
    socket.connect()

    return () => {
      socket.off("connect", onConnect)
      socket.off("disconnect", onDisconnect)
      socket.off("connect_error", onError)
      socket.disconnect()
      setStatus("disconnected")
    }
  }, [token, logout, setStatus])
}

/**
 * Pushes incoming messages into the react-query cache and counts unread ones.
 * Also re-syncs after a reconnect, since messages sent meanwhile were missed.
 */
export function useRealtimeMessages(currentUserId: string) {
  const queryClient = useQueryClient()
  const hasConnectedBefore = useRef(false)

  useEffect(() => {
    const onMessage = (message: Message) => {
      addMessageToCache(queryClient, message)

      const { activeChannelId, incrementUnread } = useChatStore.getState()
      const isMine = getSenderId(message) === currentUserId

      if (!isMine && message.channelId !== activeChannelId) {
        incrementUnread(message.channelId)
      }
    }

    const onConnect = () => {
      if (hasConnectedBefore.current) {
        queryClient.invalidateQueries({ queryKey: ["messages"] })
      }
      hasConnectedBefore.current = true
    }

    socket.on(SOCKET_EVENTS.NEW_MESSAGE_RECEIVED, onMessage)
    socket.on("connect", onConnect)

    return () => {
      socket.off(SOCKET_EVENTS.NEW_MESSAGE_RECEIVED, onMessage)
      socket.off("connect", onConnect)
    }
  }, [queryClient, currentUserId])
}

/**
 * The server only delivers a channel's messages to sockets in its room, so
 * join every channel of the workspace (again after each reconnect, since
 * rooms are lost when the connection drops).
 */
export function useJoinChannelRooms(channelIds: string[]) {
  const status = useSocketStore((s) => s.status)
  const key = channelIds.join(",")

  useEffect(() => {
    if (status !== "connected" || !key) return

    for (const channelId of key.split(",")) {
      emitWithAck(SOCKET_EVENTS.JOIN_CHANNEL, { channelId }).catch(() => {
        // Not fatal: the channel just won't update live. Sending still works.
      })
    }
  }, [status, key])
}
