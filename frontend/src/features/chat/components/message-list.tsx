import { Loader2, MessageSquareDashed, RotateCw } from "lucide-react"
import { Fragment, useLayoutEffect, useMemo, useRef } from "react"

import { EmptyState } from "@/components/common/empty-state"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { formatDayLabel, isSameDay } from "@/lib/format"
import type { Workspace } from "@/types/api"

import { useMessages } from "../hooks/use-messages"
import { getSenderId, resolveSender } from "../utils"
import { MessageItem } from "./message-item"

const COMPACT_WINDOW_MS = 5 * 60_000

interface Props {
  channelId: string
  channelName: string
  workspace: Workspace
  currentUserId: string
}

export function MessageList({
  channelId,
  channelName,
  workspace,
  currentUserId,
}: Props) {
  const query = useMessages(channelId)
  const messages = useMemo(() => query.data ?? [], [query.data])

  const containerRef = useRef<HTMLDivElement>(null)
  const stickToBottom = useRef(true)
  const prev = useRef({ firstId: "", lastId: "" })
  // List height at the moment "Load older" was clicked (see loadOlder)
  const heightBeforeLoad = useRef(0)

  // Keep the view where the user expects it:
  //  - first load / new message while at the bottom (or my own): scroll down
  //  - older messages prepended: keep the same message under the cursor
  useLayoutEffect(() => {
    const el = containerRef.current
    if (!el || messages.length === 0) return

    const firstId = messages[0]._id
    const lastMessage = messages[messages.length - 1]
    const { firstId: prevFirst, lastId: prevLast } = prev.current

    if (prevFirst && firstId !== prevFirst && lastMessage._id === prevLast) {
      el.scrollTop += el.scrollHeight - heightBeforeLoad.current
    } else if (lastMessage._id !== prevLast) {
      const mine = getSenderId(lastMessage) === currentUserId
      if (!prevLast || stickToBottom.current || mine) {
        el.scrollTop = el.scrollHeight
      }
    }

    prev.current = { firstId, lastId: lastMessage._id }
  }, [messages, currentUserId])

  // Remember the height just before older messages are fetched, so the
  // layout effect can keep the same message under the cursor afterwards.
  // Measured here (not in the effect) so late-loading avatars can't skew it.
  function loadOlder() {
    heightBeforeLoad.current = containerRef.current?.scrollHeight ?? 0
    query.fetchNextPage()
  }

  function handleScroll() {
    const el = containerRef.current
    if (!el) return
    stickToBottom.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120
  }

  if (query.isPending) {
    return (
      <div className="flex-1 space-y-5 overflow-hidden p-4">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex gap-3">
            <Skeleton className="size-9 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3.5 w-32" />
              <Skeleton className="h-3.5 w-full max-w-md" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (query.isError) {
    return (
      <EmptyState
        icon={RotateCw}
        title="Couldn't load messages"
        description="Something went wrong while fetching this channel."
        action={
          <Button variant="outline" onClick={() => query.refetch()}>
            Try again
          </Button>
        }
      />
    )
  }

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      // overflow-anchor off: we restore the scroll position ourselves when older pages load
      className="flex-1 overflow-y-auto pb-4 [overflow-anchor:none]"
    >
      {query.hasNextPage ? (
        <div className="flex justify-center p-3">
          <Button
            variant="outline"
            size="sm"
            onClick={loadOlder}
            disabled={query.isFetchingNextPage}
          >
            {query.isFetchingNextPage && <Loader2 className="animate-spin" />}
            Load older messages
          </Button>
        </div>
      ) : (
        <div className="px-6 pt-8 pb-2">
          <h2 className="text-2xl font-bold"># {channelName}</h2>
          <p className="text-sm text-muted-foreground">
            {messages.length === 0
              ? "No messages yet — say hello!"
              : `This is the beginning of #${channelName}.`}
          </p>
        </div>
      )}

      {messages.length === 0 && (
        <EmptyState
          icon={MessageSquareDashed}
          title="It's quiet in here"
          description="Be the first to post in this channel."
          className="py-16"
        />
      )}

      {messages.map((message, index) => {
        const previous = messages[index - 1]
        const newDay = !previous || !isSameDay(previous.createdAt, message.createdAt)
        const senderId = getSenderId(message)

        const compact =
          !newDay &&
          getSenderId(previous) === senderId &&
          new Date(message.createdAt).getTime() -
            new Date(previous.createdAt).getTime() <
            COMPACT_WINDOW_MS

        return (
          <Fragment key={message._id}>
            {newDay && (
              <div className="my-4 flex items-center gap-3 px-4">
                <div className="h-px flex-1 bg-border" />
                <span className="rounded-full border bg-background px-3 py-0.5 text-xs font-medium text-muted-foreground">
                  {formatDayLabel(message.createdAt)}
                </span>
                <div className="h-px flex-1 bg-border" />
              </div>
            )}
            <MessageItem
              message={message}
              sender={resolveSender(message, workspace)}
              compact={compact}
              isMine={senderId === currentUserId}
            />
          </Fragment>
        )
      })}
    </div>
  )
}
