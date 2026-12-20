import { create } from "zustand"
import { persist } from "zustand/middleware"

import { AUTH_STORAGE_KEY } from "@/lib/constants"
import { isTokenExpired } from "@/lib/jwt"
import type { AuthUser } from "@/types/api"

interface AuthState {
  token: string | null
  user: AuthUser | null
  setSession: (token: string, user: AuthUser) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => set({ token, user }),
      logout: () => set({ token: null, user: null }),
    }),
    {
      name: AUTH_STORAGE_KEY,
      partialize: ({ token, user }) => ({ token, user }),
      // Drop a stored session whose token has already expired
      onRehydrateStorage: () => (state) => {
        if (state?.token && isTokenExpired(state.token)) state.logout()
      },
    }
  )
)

export const selectIsAuthenticated = (s: AuthState) => Boolean(s.token && s.user)
