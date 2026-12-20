import { Hash, Plus } from "lucide-react"
import { useState } from "react"
import { NavLink } from "react-router-dom"

import { Skeleton } from "@/components/ui/skeleton"
import { ROUTES } from "@/lib/constants"
import { cn } from "@/lib/utils"
import { useChatStore } from "@/stores/chat.store"
import type { Channel } from "@/types/api"

import { CreateChannelDialog } from "./create-channel-dialog"

interface Props {
  workspaceId: string
  channels: Channel[]
  loading: boolean
  isAdmin: boolean
}

export function ChannelList({ workspaceId, channels, loading, isAdmin }: Props) {
  const unread = useChatStore((s) => s.unread)
  const [creating, setCreating] = useState(false)

  return (
    <section className="px-2">
      <div className="mb-1 flex items-center justify-between px-2">
        <h2 className="text-xs font-semibold tracking-wider text-sidebar-foreground/60 uppercase">
          Channels
        </h2>
        {isAdmin && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="grid size-6 place-items-center rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-white"
            aria-label="Create a channel"
          >
            <Plus className="size-4" />
          </button>
        )}
      </div>

      <ul className="space-y-0.5">
        {loading &&
          channels.length === 0 &&
          Array.from({ length: 3 }, (_, i) => (
            <li key={i} className="px-2 py-1.5">
              <Skeleton className="h-4 w-3/4 bg-white/10" />
            </li>
          ))}

        {channels.map((channel) => {
          const count = unread[channel._id] ?? 0

          return (
            <li key={channel._id}>
              <NavLink
                to={ROUTES.channel(workspaceId, channel._id)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
                    isActive
                      ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                      : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-white",
                    count > 0 && "font-semibold text-white"
                  )
                }
              >
                <Hash className="size-4 shrink-0 opacity-70" />
                <span className="flex-1 truncate">{channel.name}</span>
                {count > 0 && (
                  <span className="min-w-5 rounded-full bg-rose-500 px-1.5 text-center text-[11px] leading-5 font-bold text-white">
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </NavLink>
            </li>
          )
        })}
      </ul>

      <CreateChannelDialog
        workspaceId={workspaceId}
        open={creating}
        onOpenChange={setCreating}
      />
    </section>
  )
}
