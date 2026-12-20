import { Hash } from "lucide-react"
import { useEffect } from "react"
import { useParams } from "react-router-dom"

import { EmptyState } from "@/components/common/empty-state"
import { PageLoader } from "@/components/common/page-loader"
import { PageHeader } from "@/components/layout/page-header"
import { useCurrentUser } from "@/features/auth/hooks/use-auth"
import { ChannelHeader } from "@/features/chat/components/channel-header"
import { MessageComposer } from "@/features/chat/components/message-composer"
import { MessageList } from "@/features/chat/components/message-list"
import { useChatStore } from "@/stores/chat.store"

import { useWorkspaceContext } from "./workspace-context"

export default function ChannelPage() {
  const { channelId = "" } = useParams()
  const user = useCurrentUser()
  const { workspace, channels, channelsLoading } = useWorkspaceContext()
  const setActiveChannel = useChatStore((s) => s.setActiveChannel)

  const channel = channels.find((c) => c._id === channelId)

  // Tells the realtime layer which channel is open, so it doesn't count its messages as unread
  useEffect(() => {
    setActiveChannel(channelId)
    return () => setActiveChannel(null)
  }, [channelId, setActiveChannel])

  if (!channel) {
    if (channelsLoading && workspace.channels.includes(channelId)) {
      return <PageLoader />
    }

    return (
      <>
        <PageHeader title={workspace.name} />
        <EmptyState
          icon={Hash}
          title="Channel not found"
          description="This channel doesn't exist in this workspace."
        />
      </>
    )
  }

  return (
    <>
      <ChannelHeader
        channelName={channel.name}
        workspaceName={workspace.name}
        memberCount={workspace.members.length}
      />
      {/* key: a fresh list (and scroll state) per channel */}
      <MessageList
        key={channel._id}
        channelId={channel._id}
        channelName={channel.name}
        workspace={workspace}
        currentUserId={user.id}
      />
      <MessageComposer key={`composer-${channel._id}`} channelId={channel._id} channelName={channel.name} />
    </>
  )
}
