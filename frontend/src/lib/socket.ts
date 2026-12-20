import { io, type ManagerOptions, type Socket, type SocketOptions } from "socket.io-client"

import { useAuthStore } from "@/stores/auth.store"
import type { SocketAck } from "@/types/api"

import { SOCKET_URL } from "./constants"

const options: Partial<ManagerOptions & SocketOptions> = {
  // Connected explicitly once the user is signed in (see useSocketConnection)
  autoConnect: false,
  // A function, so reconnects always send the current token
  auth: (cb) => cb({ token: useAuthStore.getState().token }),
}

/** The single socket.io connection shared by the whole app. */
export const socket: Socket = SOCKET_URL ? io(SOCKET_URL, options) : io(options)

/**
 * Emits an event and resolves with the `data` of the server's ack.
 * Rejects if the socket is down, the ack times out, or the server answers
 * `{ success: false }` (the backend reports errors through the ack).
 */
export async function emitWithAck<T = unknown>(
  event: string,
  payload: unknown
): Promise<T> {
  if (!socket.connected) {
    throw new Error("Not connected to the chat server")
  }

  const ack = (await socket.timeout(8000).emitWithAck(event, payload)) as
    | SocketAck<T>
    | undefined

  if (!ack?.success) {
    throw new Error(ack?.message ?? "The server rejected the request")
  }

  return ack.data as T
}
