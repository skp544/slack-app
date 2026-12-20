import { Hash, Menu, Users } from "lucide-react"

import { ConnectionBadge } from "@/components/common/connection-badge"
import { Button } from "@/components/ui/button"
import { useUiStore } from "@/stores/ui.store"

interface Props {
  channelName: string
  workspaceName: string
  memberCount: number
}

export function ChannelHeader({ channelName, workspaceName, memberCount }: Props) {
  const openSidebar = useUiStore((s) => s.setSidebarOpen)

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={() => openSidebar(true)}
        aria-label="Open sidebar"
      >
        <Menu />
      </Button>

      <div className="min-w-0 flex-1">
        <h1 className="flex items-center gap-1 truncate font-semibold">
          <Hash className="size-4 text-muted-foreground" />
          {channelName}
        </h1>
        <p className="truncate text-xs text-muted-foreground">{workspaceName}</p>
      </div>

      <span className="hidden items-center gap-1 text-sm text-muted-foreground sm:flex">
        <Users className="size-4" /> {memberCount}
      </span>
      <ConnectionBadge />
    </header>
  )
}
