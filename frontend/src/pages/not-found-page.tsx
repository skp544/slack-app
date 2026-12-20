import { Compass } from "lucide-react"
import { Link } from "react-router-dom"

import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { ROUTES } from "@/lib/constants"

export default function NotFoundPage() {
  return (
    <div className="flex min-h-dvh">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="The page you're looking for doesn't exist."
        action={
          <Button asChild>
            <Link to={ROUTES.home}>Go home</Link>
          </Button>
        }
      />
    </div>
  )
}
