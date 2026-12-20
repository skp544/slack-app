import type { Channel, Role, Workspace } from "@/types/api"

/** `POST /workspace` answers with the new workspace's channels already populated. */
export type CreatedWorkspace = Omit<Workspace, "channels"> & { channels: Channel[] }

import { apiClient, unwrap } from "./client"

export interface WorkspaceInput {
  name: string
  description?: string
}

export const workspaceApi = {
  /** Workspaces the signed-in user belongs to (members are populated). */
  list: () => unwrap<Workspace[]>(apiClient.get("/workspace")),

  get: (workspaceId: string) =>
    unwrap<Workspace>(apiClient.get(`/workspace/${workspaceId}`)),

  /** Only succeeds if the user is already a member of the workspace. */
  getByJoinCode: (joinCode: string) =>
    unwrap<Workspace>(
      apiClient.get(`/workspace/join/${encodeURIComponent(joinCode)}`)
    ),

  create: (input: WorkspaceInput) =>
    unwrap<CreatedWorkspace>(apiClient.post("/workspace", input)),

  update: (workspaceId: string, input: Partial<WorkspaceInput>) =>
    unwrap<Workspace>(apiClient.put(`/workspace/${workspaceId}`, input)),

  remove: (workspaceId: string) =>
    unwrap<unknown>(apiClient.delete(`/workspace/${workspaceId}`)),

  addMember: (workspaceId: string, memberId: string, role: Role) =>
    unwrap<Workspace>(
      apiClient.post(`/workspace/${workspaceId}/members`, { memberId, role })
    ),

  addChannel: (workspaceId: string, channelName: string) =>
    unwrap<Workspace>(
      apiClient.post(`/workspace/${workspaceId}/channels`, { channelName })
    ),
}
