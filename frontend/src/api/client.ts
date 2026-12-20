import axios, { isAxiosError } from "axios"

import { API_BASE_URL } from "@/lib/constants"
import { queryClient } from "@/lib/query-client"
import { useAuthStore } from "@/stores/auth.store"
import type { ApiResponse } from "@/types/api"

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
})

// Backend expects the JWT in this header (see isAuthenticated middleware)
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token
  if (token) config.headers.set("x-access-token", token)
  return config
})

// An expired/invalid token on an authenticated call means the session is over.
// The `token` check keeps a failed sign-in (also a 401) from triggering this.
apiClient.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      isAxiosError(error) &&
      error.response?.status === 401 &&
      useAuthStore.getState().token
    ) {
      useAuthStore.getState().logout()
      queryClient.clear()
    }

    return Promise.reject(error)
  }
)

/** Backend wraps payloads as { success, message, data }; callers want `data`. */
export async function unwrap<T>(request: Promise<{ data: ApiResponse<T> }>) {
  const { data } = await request
  return data.data
}
