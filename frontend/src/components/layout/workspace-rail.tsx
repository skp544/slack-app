import { Home, Plus } from "lucide-react"
import { useState } from "react"
import { Link, NavLink, useMatch } from "react-router-dom"

import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CreateWorkspaceDialog } from "@/features/workspace/components/create-workspace-dialog"
import { WorkspaceIcon } from "@/features/workspace/components/workspace-icon"
import { ROUTES } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Workspace } from "@/types/api"

import { UserMenu } from "./user-menu"

/** The narrow, dark strip on the left: home, your workspaces, account. */
export function WorkspaceRail({ workspaces }: { workspaces: Workspace[] }) {
  const [creating, setCreating] = useState(false)
  const isHome = useMatch({ path: ROUTES.home, end: true })

  return (
    <nav className="flex h-full w-[68px] shrink-0 flex-col items-center gap-3 bg-rail py-3 text-white">
      <RailItem label="Home">
        <Link
          to={ROUTES.home}
          className={cn(
            "grid size-10 place-items-center rounded-xl bg-white/10 transition hover:bg-white/20",
            isHome && "ring-2 ring-white/80"
          )}
        >
          <Home className="size-5" />
        </Link>
      </RailItem>

      <Separator className="w-8 bg-white/15" />

      <div className="flex w-full flex-1 flex-col items-center gap-3 overflow-y-auto py-1">
        {workspaces.map((workspace) => (
          <RailItem key={workspace._id} label={workspace.name}>
            <NavLink to={ROUTES.workspace(workspace._id)}>
              {({ isActive }) => (
                <WorkspaceIcon
                  name={workspace.name}
                  className={cn(
                    "transition hover:scale-105",
                    isActive
                      ? "ring-2 ring-white ring-offset-2 ring-offset-rail"
                      : "opacity-80 hover:opacity-100"
                  )}
                />
              )}
            </NavLink>
          </RailItem>
        ))}

        <RailItem label="Create a workspace">
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="grid size-10 place-items-center rounded-xl border border-dashed border-white/40 text-white/70 transition hover:border-white hover:text-white"
            aria-label="Create a workspace"
          >
            <Plus className="size-5" />
          </button>
        </RailItem>
      </div>

      <UserMenu />

      <CreateWorkspaceDialog open={creating} onOpenChange={setCreating} />
    </nav>
  )
}

function RailItem({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>{children}</div>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
