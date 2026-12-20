import { SendHorizontal } from "lucide-react"
import { useRef, useState, type KeyboardEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { getErrorMessage } from "@/lib/errors"
import { useSocketStore } from "@/stores/socket.store"

import { useSendMessage } from "../hooks/use-messages"

interface Props {
  channelId: string
  channelName: string
}

export function MessageComposer({ channelId, channelName }: Props) {
  const send = useSendMessage(channelId)
  const status = useSocketStore((s) => s.status)
  const [value, setValue] = useState("")
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const offline = status !== "connected"
  const canSend = value.trim().length > 0 && !offline

  function submit() {
    const body = value.trim()
    if (!body || offline) return

    setValue("")
    send.mutate(body, {
      onError: (err) => {
        // Give the text back so nothing is lost
        setValue((current) => current || body)
        toast.error(getErrorMessage(err, "Message not sent"))
      },
    })
    textareaRef.current?.focus()
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  return (
    <div className="px-4 pb-4">
      <div className="flex items-end gap-2 rounded-2xl border bg-card p-2 shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
        <Textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={
            offline ? "Reconnecting…" : `Message #${channelName}`
          }
          rows={1}
          disabled={offline}
          className="max-h-40 min-h-9 resize-none border-0 bg-transparent px-2 py-1.5 shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <Button
          size="icon"
          onClick={submit}
          disabled={!canSend}
          aria-label="Send message"
        >
          <SendHorizontal />
        </Button>
      </div>
      <p className="mt-1.5 px-2 text-xs text-muted-foreground">
        <kbd className="font-sans font-medium">Enter</kbd> to send ·{" "}
        <kbd className="font-sans font-medium">Shift + Enter</kbd> for a new line
      </p>
    </div>
  )
}
