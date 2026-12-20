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

import { useJoinCodeLookup } from "../hooks/use-workspaces"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
}

/**
 * Opens a workspace by its join code. The backend only resolves a code for
 * people who are already members, so this is a shortcut, not a way to join:
 * new members are added by an admin (using the member's user ID).
 */
export function JoinCodeDialog({ open, onOpenChange }: Props) {
  const navigate = useNavigate()
  const lookup = useJoinCodeLookup()
  const [code, setCode] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    lookup.mutate(code.trim(), {
      onSuccess: (workspace) => {
        onOpenChange(false)
        setCode("")
        navigate(ROUTES.workspace(workspace._id))
      },
      onError: (err) =>
        toast.error(getErrorMessage(err), {
          description:
            "To join a workspace, ask an admin to add you using your user ID.",
        }),
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>Open with a join code</DialogTitle>
            <DialogDescription>
              Enter a workspace&apos;s join code to jump straight to it.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2">
            <Label htmlFor="join-code">Join code</Label>
            <Input
              id="join-code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="e.g. C3Z2TC"
              className="font-mono uppercase"
              required
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button type="submit" disabled={lookup.isPending}>
              {lookup.isPending ? "Looking up…" : "Open workspace"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
