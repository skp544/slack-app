import { cn } from "@/lib/utils"

const GRADIENTS = [
  "from-fuchsia-500 to-purple-600",
  "from-sky-500 to-indigo-600",
  "from-emerald-500 to-teal-600",
  "from-amber-500 to-orange-600",
  "from-rose-500 to-pink-600",
  "from-cyan-500 to-blue-600",
]

function gradientFor(name: string) {
  let hash = 0
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  return GRADIENTS[hash % GRADIENTS.length]
}

/** Square gradient tile with the workspace's initial. */
export function WorkspaceIcon({
  name,
  className,
}: {
  name: string
  className?: string
}) {
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br font-bold text-white shadow-sm",
        gradientFor(name),
        className
      )}
    >
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  )
}
