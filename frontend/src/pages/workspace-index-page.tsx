import { Hash } from "lucide-react"
import { Navigate } from "react-router-dom"

import { EmptyState } from "@/components/common/empty-state"
import { PageLoader } from "@/components/common/page-loader"
import { PageHeader } from "@/components/layout/page-header"
import { ROUTES } from "@/lib/constants"

import { useWorkspaceContext } from "./workspace-context"

/** /w/:id has no content of its own: open the first channel (#general). */
export default function WorkspaceIndexPage() {
  const { workspace, channels, channelsLoading, isAdmin } = useWorkspaceContext()

  if (channels.length > 0) {
    return <Navigate to={ROUTES.channel(workspace._id, channels[0]._id)} replace />
  }

  if (channelsLoading) return <PageLoader />

  return (
    <>
      <PageHeader title={workspace.name} />
      <EmptyState
        icon={Hash}
        title="No channels yet"
        description={
          isAdmin
            ? "Create the first channel with the + next to “Channels”."
            : "An admin hasn't created any channels yet."
        }
      />
    </>
  )
}
