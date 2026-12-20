import { UserAvatar } from "@/components/common/user-avatar"
import { formatTime } from "@/lib/format"
import { cn } from "@/lib/utils"
import type { Message, User } from "@/types/api"

interface Props {
  message: Message
  sender: Pick<User, "_id" | "username" | "avatar">
  /** Same sender as the previous message, shortly after it: skip the header. */
  compact: boolean
  isMine: boolean
}

export function MessageItem({ message, sender, compact, isMine }: Props) {
  return (
    <div
      className={cn(
        "animate-message-in group flex gap-3 rounded-lg px-4 py-0.5 hover:bg-muted/60",
        !compact && "mt-3 pt-1"
      )}
    >
      <div className="w-9 shrink-0 pt-0.5">
        {compact ? (
          <span className="hidden pt-1 text-right text-[10px] leading-5 text-muted-foreground group-hover:block">
            {formatTime(message.createdAt)}
          </span>
        ) : (
          <UserAvatar user={sender} className="size-9" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        {!compact && (
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-semibold">
              {sender.username}
              {isMine && (
                <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                  (you)
                </span>
              )}
            </span>
            <time
              dateTime={message.createdAt}
              className="text-xs text-muted-foreground"
            >
              {formatTime(message.createdAt)}
            </time>
          </div>
        )}
        <p className="text-[15px] leading-relaxed break-words whitespace-pre-wrap">
          {message.body}
        </p>
      </div>
    </div>
  )
}
