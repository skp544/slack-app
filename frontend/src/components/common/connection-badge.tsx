import { cn } from "@/lib/utils"
import { useSocketStore, type SocketStatus } from "@/stores/socket.store"

const LABELS: Record<SocketStatus, string> = {
  connected: "Live",
  connecting: "Connecting…",
  disconnected: "Offline",
  error: "Connection error",
}

const DOT: Record<SocketStatus, string> = {
  connected: "bg-emerald-500",
  connecting: "bg-amber-500 animate-pulse",
  disconnected: "bg-muted-foreground",
  error: "bg-destructive",
}

/** Shows the state of the realtime (socket.io) connection. */
export function ConnectionBadge({ className }: { className?: string }) {
  const status = useSocketStore((s) => s.status)
  const error = useSocketStore((s) => s.error)

  return (
    <span
      title={error ?? undefined}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border bg-background px-2 py-0.5 text-xs text-muted-foreground",
        className
      )}
    >
      <span className={cn("size-1.5 rounded-full", DOT[status])} />
      {LABELS[status]}
    </span>
  )
}
