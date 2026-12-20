import { Hash, Users } from "lucide-react"
import { Link } from "react-router-dom"

import { Badge } from "@/components/ui/badge"
import { ROUTES } from "@/lib/constants"
import { cn } from "@/lib/utils"
import type { Role, Workspace } from "@/types/api"

import { WorkspaceIcon } from "./workspace-icon"

interface Props {
  workspace: Workspace
  role?: Role
}

export function WorkspaceCard({ workspace, role }: Props) {
  return (
    <Link
      to={ROUTES.workspace(workspace._id)}
      className={cn(
        "group flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-xs transition",
        "hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
      )}
    >
      <div className="flex items-start gap-3">
        <WorkspaceIcon name={workspace.name} className="size-12 text-base" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-semibold group-hover:text-primary">
            {workspace.name}
          </h3>
          <p className="line-clamp-2 min-h-8 text-sm text-muted-foreground">
            {workspace.description || "No description"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Users className="size-3.5" /> {workspace.members.length}
        </span>
        <span className="flex items-center gap-1">
          <Hash className="size-3.5" /> {workspace.channels.length}
        </span>
        {role && (
          <Badge variant={role === "admin" ? "default" : "secondary"} className="ml-auto">
            {role}
          </Badge>
        )}
      </div>
    </Link>
  )
}
