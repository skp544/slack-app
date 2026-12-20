import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { memberApi, workspaceApi, type WorkspaceInput } from "@/api"
import { queryKeys } from "@/lib/query-keys"
import type { Role, Workspace } from "@/types/api"

export function useWorkspaces() {
  return useQuery({
    queryKey: queryKeys.workspaces,
    queryFn: workspaceApi.list,
  })
}

/** A workspace picked out of the (cached) list of the user's workspaces. */
export function useWorkspace(workspaceId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.workspaces,
    queryFn: workspaceApi.list,
    select: (list) => list.find((w) => w._id === workspaceId),
    enabled: Boolean(workspaceId),
  })
}

/**
 * Asks the server whether the user is a member. Used when a workspace isn't in
 * the user's list (e.g. a stale link) to tell "no access" from "doesn't exist".
 */
export function useWorkspaceMembership(workspaceId: string, enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.membership(workspaceId),
    queryFn: () => memberApi.checkWorkspaceMembership(workspaceId),
    enabled,
    retry: false,
  })
}

export function useCreateWorkspace() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: WorkspaceInput) => workspaceApi.create(input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces }),
  })
}

export function useUpdateWorkspace(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: Partial<WorkspaceInput>) =>
      workspaceApi.update(workspaceId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces }),
  })
}

export function useDeleteWorkspace(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => workspaceApi.remove(workspaceId),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces }),
  })
}

export function useAddMember(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ memberId, role }: { memberId: string; role: Role }) =>
      workspaceApi.addMember(workspaceId, memberId, role),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces }),
  })
}

export function useJoinCodeLookup() {
  return useMutation({ mutationFn: workspaceApi.getByJoinCode })
}

/** The user's role in a workspace, or undefined if they aren't a member. */
export function getRole(workspace: Workspace, userId: string): Role | undefined {
  return workspace.members.find((m) =>
    typeof m.memberId === "string"
      ? m.memberId === userId
      : m.memberId._id === userId
  )?.role
}
