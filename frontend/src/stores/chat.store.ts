import { create } from "zustand"

interface ChatState {
  /** Channel currently open in the UI. */
  activeChannelId: string | null
  /** Unread message count per channel id, for channels that aren't open. */
  unread: Record<string, number>
  setActiveChannel: (channelId: string | null) => void
  incrementUnread: (channelId: string) => void
  reset: () => void
}

export const useChatStore = create<ChatState>((set) => ({
  activeChannelId: null,
  unread: {},
  setActiveChannel: (channelId) =>
    set((state) => {
      if (!channelId) return { activeChannelId: null }
      const { [channelId]: _read, ...unread } = state.unread
      return { activeChannelId: channelId, unread }
    }),
  incrementUnread: (channelId) =>
    set((state) => ({
      unread: { ...state.unread, [channelId]: (state.unread[channelId] ?? 0) + 1 },
    })),
  reset: () => set({ activeChannelId: null, unread: {} }),
}))
