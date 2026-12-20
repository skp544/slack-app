/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** REST base URL. Defaults to "/api/v1" (proxied to the backend by Vite in dev). */
  readonly VITE_API_URL?: string
  /** socket.io server URL. Defaults to the page origin (proxied in dev). */
  readonly VITE_SOCKET_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
