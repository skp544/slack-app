import { create } from "zustand"

export type SocketStatus =
  | "disconnected"
  | "connecting"
  | "connected"
  | "error"

interface SocketState {
  status: SocketStatus
  error: string | null
  setStatus: (status: SocketStatus, error?: string | null) => void
}

export const useSocketStore = create<SocketState>((set) => ({
  status: "disconnected",
  error: null,
  setStatus: (status, error = null) => set({ status, error }),
}))
