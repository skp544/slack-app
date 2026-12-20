import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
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
import { ROUTES } from "@/lib/constants"
import { getErrorMessage } from "@/lib/errors"

import { useCreateWorkspace } from "../hooks/use-workspaces"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateWorkspaceDialog({ open, onOpenChange }: Props) {
  const navigate = useNavigate()
  const create = useCreateWorkspace()
  const [name, setName] = useState("")
  const [description, setDescription] = useState("")

  function handleOpenChange(next: boolean) {
    if (!next) {
      setName("")
      setDescription("")
    }
    onOpenChange(next)
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    create.mutate(
      { name: name.trim(), description: description.trim() || undefined },
      {
        onSuccess: (workspace) => {
          toast.success(`Workspace "${workspace.name}" created`)
          handleOpenChange(false)
          // New workspaces start with a #general channel
          const general = workspace.channels[0]
          navigate(
            general
              ? ROUTES.channel(workspace._id, general._id)
              : ROUTES.workspace(workspace._id)
          )
        },
        onError: (err) => toast.error(getErrorMessage(err)),
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Create a workspace</DialogTitle>
            <DialogDescription>
              A workspace is where your team talks. You&apos;ll be its admin,
              and it starts with a #general channel.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="ws-name">Name</Label>
            <Input
              id="ws-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Acme Inc."
              minLength={3}
              maxLength={50}
              required
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ws-description">
              Description <span className="text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="ws-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What is this team about?"
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={create.isPending}>
              {create.isPending ? "Creating…" : "Create workspace"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
