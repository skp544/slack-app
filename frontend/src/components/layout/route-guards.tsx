import { Navigate, Outlet, useLocation } from "react-router-dom"

import { ROUTES } from "@/lib/constants"
import { selectIsAuthenticated, useAuthStore } from "@/stores/auth.store"

/** Signed-out visitors are sent to /login and come back after signing in. */
export function ProtectedRoute() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to={ROUTES.login} state={{ from: location }} replace />
  }

  return <Outlet />
}

/** Login/signup pages: signed-in users have no business here. */
export function GuestRoute() {
  const isAuthenticated = useAuthStore(selectIsAuthenticated)

  if (isAuthenticated) return <Navigate to={ROUTES.home} replace />

  return <Outlet />
}
