import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"

import {
  useRealtimeMessages,
  useSocketConnection,
} from "@/features/chat/hooks/use-socket"
import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { useWorkspaces } from "@/features/workspace/hooks/use-workspaces"
import { cn } from "@/lib/utils"
import { useUiStore } from "@/stores/ui.store"

import { WorkspaceRail } from "./workspace-rail"

/**
 * Frame for every signed-in page: the workspace rail on the left and the
 * routed page next to it. Also owns the socket connection for the session.
 */
export function AppShell() {
  const user = useCurrentUser()
  const { data: workspaces = [] } = useWorkspaces()
  const sidebarOpen = useUiStore((s) => s.sidebarOpen)
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen)
  const { pathname } = useLocation()

  useSocketConnection()
  useRealtimeMessages(user.id)

  // On mobile the sidebars are a drawer: close it after navigating
  useEffect(() => setSidebarOpen(false), [pathname, setSidebarOpen])

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      <div
        className={cn(
          "fixed inset-y-0 left-0 z-50 transition-transform duration-200 md:static md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <WorkspaceRail workspaces={workspaces} />
      </div>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <Outlet />
    </div>
  )
}
