import { useOutletContext } from "react-router-dom"

import type { Channel, Workspace } from "@/types/api"

export interface WorkspaceContext {
  workspace: Workspace
  channels: Channel[]
  channelsLoading: boolean
  isAdmin: boolean
}

/** Data of the open workspace, for the pages rendered inside WorkspaceLayout. */
export const useWorkspaceContext = () => useOutletContext<WorkspaceContext>()
