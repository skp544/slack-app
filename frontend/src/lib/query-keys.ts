/** One place for react-query keys, so invalidation can't drift from the queries. */
export const queryKeys = {
  workspaces: ["workspaces"] as const,
  channel: (channelId: string) => ["channels", channelId] as const,
  messages: (channelId: string) => ["messages", channelId] as const,
  membership: (workspaceId: string) => ["membership", workspaceId] as const,
}
