import { Check, LogOut, Monitor, Moon, Sun, UserRound } from "lucide-react"
import { useTheme } from "@/stores/theme.store"
import { toast } from "sonner"

import { UserAvatar } from "@/components/common/user-avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useCurrentUser, useLogout } from "@/features/auth/hooks/use-auth"

const THEMES = [
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
  { value: "system", label: "System", icon: Monitor },
] as const

export function UserMenu() {
  const user = useCurrentUser()
  const logout = useLogout()
  const { theme, setTheme } = useTheme()

  async function copyUserId() {
    try {
      await navigator.clipboard.writeText(user.id)
      toast.success("User ID copied", {
        description: "Share it with a workspace admin so they can add you.",
      })
    } catch {
      toast.error("Couldn't access the clipboard", { description: user.id })
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        aria-label="Account menu"
      >
        <UserAvatar user={user} className="size-10" />
      </DropdownMenuTrigger>

      <DropdownMenuContent side="right" align="end" className="w-60">
        <DropdownMenuLabel className="flex items-center gap-2.5 py-2">
          <UserAvatar user={user} className="size-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.username}</p>
            <p className="truncate text-xs font-normal text-muted-foreground">
              {user.email}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuItem onSelect={copyUserId}>
          <UserRound /> Copy my user ID
        </DropdownMenuItem>
        <DropdownMenuSeparator />

        {THEMES.map(({ value, label, icon: Icon }) => (
          <DropdownMenuItem key={value} onSelect={() => setTheme(value)}>
            <Icon /> {label} theme
            {theme === value && <Check className="ml-auto" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />

        <DropdownMenuItem variant="destructive" onSelect={logout}>
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
