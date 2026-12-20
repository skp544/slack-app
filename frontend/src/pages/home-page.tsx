import { KeyRound, Layers, Plus, RotateCw } from "lucide-react"
import { useState } from "react"

import { EmptyState } from "@/components/common/empty-state"
import { ConnectionBadge } from "@/components/common/connection-badge"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { CreateWorkspaceDialog } from "@/features/workspace/components/create-workspace-dialog"
import { JoinCodeDialog } from "@/features/workspace/components/join-code-dialog"
import { WorkspaceCard } from "@/features/workspace/components/workspace-card"
import { getRole, useWorkspaces } from "@/features/workspace/hooks/use-workspaces"

export default function HomePage() {
  const user = useCurrentUser()
  const workspaces = useWorkspaces()
  const [creating, setCreating] = useState(false)
  const [joining, setJoining] = useState(false)

  return (
    <main className="flex min-w-0 flex-1 flex-col">
      <PageHeader title="Home">
        <ConnectionBadge />
      </PageHeader>

      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl space-y-8 p-6 md:p-10">
          <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">
                Hi, {user.username} 👋
              </h2>
              <p className="mt-1 text-muted-foreground">
                Pick a workspace to jump back in, or start a new one.
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setJoining(true)}>
                <KeyRound /> Join code
              </Button>
              <Button onClick={() => setCreating(true)}>
                <Plus /> New workspace
              </Button>
            </div>
          </section>

          {workspaces.isPending && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }, (_, i) => (
                <Skeleton key={i} className="h-36 rounded-2xl" />
              ))}
            </div>
          )}

          {workspaces.isError && (
            <EmptyState
              icon={RotateCw}
              title="Couldn't load your workspaces"
              action={
                <Button variant="outline" onClick={() => workspaces.refetch()}>
                  Try again
                </Button>
              }
            />
          )}

          {workspaces.isSuccess && workspaces.data.length === 0 && (
            <EmptyState
              icon={Layers}
              title="You're not in any workspace yet"
              description="Create one for your team, or ask an admin to add you using your user ID (find it in your profile menu)."
              action={
                <Button onClick={() => setCreating(true)}>
                  <Plus /> Create a workspace
                </Button>
              }
              className="rounded-2xl border border-dashed py-16"
            />
          )}

          {workspaces.isSuccess && workspaces.data.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {workspaces.data.map((workspace) => (
                <WorkspaceCard
                  key={workspace._id}
                  workspace={workspace}
                  role={getRole(workspace, user.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <CreateWorkspaceDialog open={creating} onOpenChange={setCreating} />
      <JoinCodeDialog open={joining} onOpenChange={setJoining} />
    </main>
  )
}
