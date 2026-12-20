import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { initials } from "@/lib/format"
import { cn } from "@/lib/utils"

// Deterministic colour per name, so the same person always looks the same
const COLORS = [
  "bg-rose-500",
  "bg-orange-500",
  "bg-amber-500",
  "bg-emerald-500",
  "bg-teal-500",
  "bg-sky-500",
  "bg-indigo-500",
  "bg-fuchsia-500",
]

function colorFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return COLORS[hash % COLORS.length]
}

interface UserAvatarProps {
  user: { username: string; avatar?: string }
  className?: string
}

export function UserAvatar({ user, className }: UserAvatarProps) {
  return (
    <Avatar className={cn("rounded-lg after:rounded-lg", className)}>
      {user.avatar && <AvatarImage src={user.avatar} alt={user.username} />}
      <AvatarFallback
        className={cn("rounded-lg font-semibold text-white", colorFor(user.username))}
      >
        {initials(user.username)}
      </AvatarFallback>
    </Avatar>
  )
}
