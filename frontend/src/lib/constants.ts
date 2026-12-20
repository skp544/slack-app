export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "/api/v1"

/** `undefined` makes socket.io connect to the page origin (Vite proxies it in dev). */
export const SOCKET_URL = import.meta.env.VITE_SOCKET_URL

export const AUTH_STORAGE_KEY = "slack-app-auth"

export const MESSAGES_PAGE_SIZE = 30

/** Must match backend/src/utils/common/event-constants.js */
export const SOCKET_EVENTS = {
  NEW_MESSAGE: "newMessage",
  NEW_MESSAGE_RECEIVED: "newMessageReceived",
  JOIN_CHANNEL: "joinChannel",
} as const

export const ROUTES = {
  home: "/",
  login: "/login",
  signup: "/signup",
  workspace: (workspaceId: string) => `/w/${workspaceId}`,
  channel: (workspaceId: string, channelId: string) =>
    `/w/${workspaceId}/c/${channelId}`,
} as const
