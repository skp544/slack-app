import { useMutation, useQueries, useQueryClient } from "@tanstack/react-query"

import { channelApi, workspaceApi, type ChannelWithMessages } from "@/api"
import { queryKeys } from "@/lib/query-keys"

/**
 * A workspace only lists channel ids, so fetch each channel for its name.
 * "general" is pinned first, the rest keep the order of the ids.
 */
export function useChannels(channelIds: string[]) {
  return useQueries({
    queries: channelIds.map((id) => ({
      queryKey: queryKeys.channel(id),
      queryFn: () => channelApi.getById(id),
      staleTime: 5 * 60_000,
    })),
    combine: (results) => {
      const channels = results
        .map((r) => r.data)
        .filter((c): c is ChannelWithMessages => Boolean(c))
        .sort(
          (a, b) =>
            Number(b.name === "general") - Number(a.name === "general")
        )

      return {
        channels,
        isPending: results.some((r) => r.isPending),
      }
    },
  })
}

export function useAddChannel(workspaceId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (channelName: string) =>
      workspaceApi.addChannel(workspaceId, channelName),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.workspaces }),
  })
}
