import { MessagesSquare } from "lucide-react"

import { cn } from "@/lib/utils"

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 font-semibold", className)}>
      <span className="grid size-9 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
        <MessagesSquare className="size-5" />
      </span>
      <span className="text-lg tracking-tight">Slack App</span>
    </div>
  )
}
