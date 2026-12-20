import { useState, type FormEvent } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { getErrorMessage } from "@/lib/errors"

import { useAddChannel } from "../hooks/use-channels"

interface Props {
  workspaceId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateChannelDialog({ workspaceId, open, onOpenChange }: Props) {
  const addChannel = useAddChannel(workspaceId)
  const [name, setName] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    // Channel names are lowercase and dash-separated, like Slack
    const channelName = name.trim().toLowerCase().replace(/\s+/g, "-")

    addChannel.mutate(channelName, {
      onSuccess: () => {
        toast.success(`#${channelName} created`)
        setName("")
        onOpenChange(false)
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Create a channel</DialogTitle>
            <DialogDescription>
              Channels are where conversations about a topic happen.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="channel-name">Name</Label>
            <div className="relative">
              <span className="absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground">
                #
              </span>
              <Input
                id="channel-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="design-review"
                maxLength={50}
                className="pl-7"
                required
                autoFocus
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="submit" disabled={addChannel.isPending}>
              {addChannel.isPending ? "Creating…" : "Create channel"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
