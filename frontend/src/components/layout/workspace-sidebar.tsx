import { ChevronDown, Settings2 } from "lucide-react"
import { useState } from "react"

import { ChannelList } from "@/features/channel/components/channel-list"
import { WorkspaceSettingsDialog } from "@/features/workspace/components/workspace-settings-dialog"
import { cn } from "@/lib/utils"
import { useUiStore } from "@/stores/ui.store"
import type { Channel, Workspace } from "@/types/api"

interface Props {
  workspace: Workspace
  channels: Channel[]
  channelsLoading: boolean
  isAdmin: boolean
}

/** The channel list of the open workspace (the second column). */
export function WorkspaceSidebar({
  workspace,
  channels,
  channelsLoading,
  isAdmin,
}: Props) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const sidebarOpen = useUiStore((s) => s.sidebarOpen)

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-[68px] z-40 flex w-64 shrink-0 flex-col bg-sidebar text-sidebar-foreground transition-transform duration-200",
        "md:static md:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-[calc(100%+68px)]"
      )}
    >
      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="flex h-14 shrink-0 items-center gap-2 border-b border-sidebar-border px-4 text-left transition hover:bg-sidebar-accent"
      >
        <span className="min-w-0 flex-1">
          <span className="block truncate font-bold text-white">
            {workspace.name}
          </span>
          <span className="block truncate text-xs text-sidebar-foreground/60">
            {workspace.members.length}{" "}
            {workspace.members.length === 1 ? "member" : "members"}
          </span>
        </span>
        <ChevronDown className="size-4 opacity-70" />
      </button>

      <div className="flex-1 overflow-y-auto py-3">
        <ChannelList
          workspaceId={workspace._id}
          channels={channels}
          loading={channelsLoading}
          isAdmin={isAdmin}
        />
      </div>

      <button
        type="button"
        onClick={() => setSettingsOpen(true)}
        className="flex items-center gap-2 border-t border-sidebar-border px-4 py-3 text-sm text-sidebar-foreground/70 transition hover:bg-sidebar-accent hover:text-white"
      >
        <Settings2 className="size-4" />
        {isAdmin ? "Manage workspace" : "Workspace info"}
      </button>

      <WorkspaceSettingsDialog
        workspace={workspace}
        isAdmin={isAdmin}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />
    </aside>
  )
}
