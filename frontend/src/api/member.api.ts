import type { User } from "@/types/api"

import { apiClient, unwrap } from "./client"

export const memberApi = {
  /** Resolves with the user if they belong to the workspace, rejects otherwise. */
  checkWorkspaceMembership: (workspaceId: string) =>
    unwrap<User>(apiClient.get(`/members/workspace/${workspaceId}`)),
}
