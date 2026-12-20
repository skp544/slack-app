import { Hash, Radio, ShieldCheck } from "lucide-react"
import type { ReactNode } from "react"

import { Logo } from "@/components/common/logo"

const FEATURES = [
  { icon: Hash, text: "Organised channels for every topic" },
  { icon: Radio, text: "Real-time messages, no refreshing" },
  { icon: ShieldCheck, text: "Private workspaces, admin controls" },
]

/** Split-screen layout shared by the login and signup pages. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-[oklch(0.3_0.1_326)] via-[oklch(0.25_0.09_320)] to-[oklch(0.18_0.06_300)] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -top-24 -right-24 size-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 size-96 rounded-full bg-emerald-400/20 blur-3xl" />

        <Logo className="relative" />

        <div className="relative max-w-md space-y-8">
          <h2 className="text-4xl leading-tight font-bold tracking-tight">
            Where your team gets work done, together.
          </h2>
          <ul className="space-y-4">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-white/85">
                <span className="grid size-9 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-white/50">
          Built with React, Tailwind CSS &amp; socket.io
        </p>
      </aside>

      <main className="flex items-center justify-center bg-background p-6">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </div>
  )
}
