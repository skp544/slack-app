import { Loader2, LockKeyhole } from "lucide-react"
import { useEffect } from "react"
import { Link, Outlet, useParams } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"

import { EmptyState } from "@/components/common/empty-state"
import { PageHeader } from "@/components/layout/page-header"
import { WorkspaceSidebar } from "@/components/layout/workspace-sidebar"
import { Button } from "@/components/ui/button"
import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { useChannels } from "@/features/channel/hooks/use-channels"
import { useJoinChannelRooms } from "@/features/chat/hooks/use-socket"
import {
  getRole,
  useWorkspace,
  useWorkspaceMembership,
} from "@/features/workspace/hooks/use-workspaces"
import { ROUTES } from "@/lib/constants"
import { queryKeys } from "@/lib/query-keys"
import type { WorkspaceContext } from "./workspace-context"

export default function WorkspaceLayout() {
  const { workspaceId = "" } = useParams()
  const user = useCurrentUser()
  const queryClient = useQueryClient()

  const workspaceQuery = useWorkspace(workspaceId)
  const workspace = workspaceQuery.data

  // Not in the user's list? Ask the server whether that's "no access" or a stale list
  const notInList = workspaceQuery.isSuccess && !workspace
  const membership = useWorkspaceMembership(workspaceId, notInList)

  useEffect(() => {
    if (membership.isSuccess) {
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces })
    }
  }, [membership.isSuccess, queryClient])

  const channelIds = workspace?.channels ?? []
  const { channels, isPending: channelsLoading } = useChannels(channelIds)
  useJoinChannelRooms(channelIds)

  if (workspaceQuery.isPending || (notInList && membership.isPending)) {
    return (
      <div className="grid flex-1 place-items-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    )
  }

  if (!workspace) {
    return (
      <main className="flex min-w-0 flex-1 flex-col">
        <PageHeader title="Workspace" />
        <EmptyState
          icon={LockKeyhole}
          title="Workspace unavailable"
          description="It doesn't exist, or you're not a member. Ask an admin to add you with your user ID."
          action={
            <Button asChild>
              <Link to={ROUTES.home}>Back home</Link>
            </Button>
          }
        />
      </main>
    )
  }

  const context: WorkspaceContext = {
    workspace,
    channels,
    channelsLoading,
    isAdmin: getRole(workspace, user.id) === "admin",
  }

  return (
    <>
      <WorkspaceSidebar
        workspace={workspace}
        channels={channels}
        channelsLoading={channelsLoading}
        isAdmin={context.isAdmin}
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <Outlet context={context} />
      </main>
    </>
  )
}
