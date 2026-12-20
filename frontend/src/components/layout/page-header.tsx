import { Menu } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { useUiStore } from "@/stores/ui.store"

interface Props {
  title: string
  children?: ReactNode
}

/** Top bar for pages without a channel header; carries the mobile menu button. */
export function PageHeader({ title, children }: Props) {
  const setSidebarOpen = useUiStore((s) => s.setSidebarOpen)

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b px-4">
      <Button
        variant="ghost"
        size="icon-sm"
        className="md:hidden"
        onClick={() => setSidebarOpen(true)}
        aria-label="Open sidebar"
      >
        <Menu />
      </Button>
      <h1 className="flex-1 truncate font-semibold">{title}</h1>
      {children}
    </header>
  )
}
