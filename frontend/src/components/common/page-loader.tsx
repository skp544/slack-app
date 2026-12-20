import { Loader2 } from "lucide-react"

export function PageLoader() {
  return (
    <div className="grid h-full flex-1 place-items-center">
      <Loader2 className="size-6 animate-spin text-muted-foreground" />
    </div>
  )
}
