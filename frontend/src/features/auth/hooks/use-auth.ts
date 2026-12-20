import { useMutation, useQueryClient } from "@tanstack/react-query"
import { useCallback } from "react"

import { authApi } from "@/api"
import { decodeJwt } from "@/lib/jwt"
import { useAuthStore } from "@/stores/auth.store"
import { useChatStore } from "@/stores/chat.store"

export function useSignin() {
  const setSession = useAuthStore((s) => s.setSession)

  return useMutation({
    mutationFn: authApi.signin,
    onSuccess: ({ token, username, email, avatar }) => {
      // The signin response has no user id; it's inside the JWT
      const id = decodeJwt(token)?.id

      if (!id) throw new Error("Received an invalid token from the server")

      setSession(token, { id, username, email, avatar })
    },
  })
}

export function useSignup() {
  return useMutation({ mutationFn: authApi.signup })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const logout = useAuthStore((s) => s.logout)
  const resetChat = useChatStore((s) => s.reset)

  return useCallback(() => {
    logout()
    resetChat()
    queryClient.clear()
  }, [logout, resetChat, queryClient])
}

/** The signed-in user. Only call inside authenticated routes. */
export function useCurrentUser() {
  const user = useAuthStore((s) => s.user)

  if (!user) throw new Error("useCurrentUser used outside an authenticated route")

  return user
}
