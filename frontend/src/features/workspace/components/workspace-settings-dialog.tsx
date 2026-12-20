import { useState, type FormEvent } from "react"
import { useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { CopyButton } from "@/components/common/copy-button"
import { UserAvatar } from "@/components/common/user-avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ROUTES } from "@/lib/constants"
import { getErrorMessage } from "@/lib/errors"
import type { Role, Workspace } from "@/types/api"

import {
  useAddMember,
  useDeleteWorkspace,
  useUpdateWorkspace,
} from "../hooks/use-workspaces"

interface Props {
  workspace: Workspace
  isAdmin: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function WorkspaceSettingsDialog({
  workspace,
  isAdmin,
  open,
  onOpenChange,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{workspace.name}</DialogTitle>
          <DialogDescription>
            {isAdmin
              ? "Manage your workspace."
              : "Workspace details. Only admins can change settings."}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="general">
          <TabsList>
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="members">Members</TabsTrigger>
            {isAdmin && <TabsTrigger value="danger">Danger zone</TabsTrigger>}
          </TabsList>

          <TabsContent value="general" className="pt-3">
            <GeneralTab workspace={workspace} isAdmin={isAdmin} />
          </TabsContent>
          <TabsContent value="members" className="pt-3">
            <MembersTab workspace={workspace} isAdmin={isAdmin} />
          </TabsContent>
          {isAdmin && (
            <TabsContent value="danger" className="pt-3">
              <DangerTab
                workspace={workspace}
                onDeleted={() => onOpenChange(false)}
              />
            </TabsContent>
          )}
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}

function GeneralTab({ workspace, isAdmin }: Pick<Props, "workspace" | "isAdmin">) {
  const update = useUpdateWorkspace(workspace._id)
  const [name, setName] = useState(workspace.name)
  const [description, setDescription] = useState(workspace.description ?? "")

  const unchanged =
    name.trim() === workspace.name &&
    description.trim() === (workspace.description ?? "")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    update.mutate(
      { name: name.trim(), description: description.trim() },
      {
        onSuccess: () => toast.success("Workspace updated"),
        onError: (err) => toast.error(getErrorMessage(err)),
      }
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="settings-name">Name</Label>
        <Input
          id="settings-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          minLength={3}
          maxLength={50}
          required
          disabled={!isAdmin}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="settings-description">Description</Label>
        <Input
          id="settings-description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={!isAdmin}
        />
      </div>

      <div className="space-y-2">
        <Label>Join code</Label>
        <div className="flex items-center gap-2">
          <code className="flex-1 rounded-md border bg-muted px-3 py-1.5 font-mono text-sm tracking-widest">
            {workspace.joinCode}
          </code>
          <CopyButton value={workspace.joinCode} label="Join code copied" />
        </div>
      </div>

      {isAdmin && (
        <Button type="submit" disabled={unchanged || update.isPending}>
          {update.isPending ? "Saving…" : "Save changes"}
        </Button>
      )}
    </form>
  )
}

function MembersTab({ workspace, isAdmin }: Pick<Props, "workspace" | "isAdmin">) {
  const addMember = useAddMember(workspace._id)
  const [memberId, setMemberId] = useState("")
  const [role, setRole] = useState<Role>("member")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    addMember.mutate(
      { memberId: memberId.trim(), role },
      {
        onSuccess: () => {
          toast.success("Member added")
          setMemberId("")
        },
        onError: (err) => toast.error(getErrorMessage(err)),
      }
    )
  }

  return (
    <div className="space-y-4">
      <ul className="max-h-56 space-y-1 overflow-y-auto pr-1">
        {workspace.members.map((m) => {
          const user = typeof m.memberId === "string" ? null : m.memberId

          return (
            <li key={m._id} className="flex items-center gap-3 rounded-lg p-1.5">
              <UserAvatar
                user={user ?? { username: "?" }}
                className="size-8"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {user?.username ?? "Unknown user"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {user?.email}
                </p>
              </div>
              <Badge variant={m.role === "admin" ? "default" : "secondary"}>
                {m.role}
              </Badge>
            </li>
          )
        })}
      </ul>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="space-y-2 border-t pt-4">
          <Label htmlFor="member-id">Add a member</Label>
          <div className="flex gap-2">
            <Input
              id="member-id"
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              placeholder="User ID (24 characters)"
              pattern="[a-fA-F0-9]{24}"
              title="A 24-character user ID"
              className="font-mono text-xs"
              required
            />
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as Role)}
              aria-label="Role"
              className="h-9 rounded-md border bg-background px-2 text-sm"
            >
              <option value="member">member</option>
              <option value="admin">admin</option>
            </select>
            <Button type="submit" disabled={addMember.isPending}>
              Add
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Ask them to copy their user ID from their profile menu.
          </p>
        </form>
      )}
    </div>
  )
}

function DangerTab({
  workspace,
  onDeleted,
}: {
  workspace: Workspace
  onDeleted: () => void
}) {
  const navigate = useNavigate()
  const remove = useDeleteWorkspace(workspace._id)
  const [confirmation, setConfirmation] = useState("")

  function handleDelete() {
    remove.mutate(undefined, {
      onSuccess: () => {
        toast.success(`"${workspace.name}" was deleted`)
        onDeleted()
        navigate(ROUTES.home)
      },
      onError: (err) => toast.error(getErrorMessage(err)),
    })
  }

  return (
    <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
      <p className="text-sm">
        Deleting this workspace permanently removes all of its channels. This
        can&apos;t be undone.
      </p>
      <div className="space-y-2">
        <Label htmlFor="confirm-name">
          Type <strong>{workspace.name}</strong> to confirm
        </Label>
        <Input
          id="confirm-name"
          value={confirmation}
          onChange={(e) => setConfirmation(e.target.value)}
        />
      </div>
      <Button
        variant="destructive"
        disabled={confirmation !== workspace.name || remove.isPending}
        onClick={handleDelete}
      >
        {remove.isPending ? "Deleting…" : "Delete workspace"}
      </Button>
    </div>
  )
}
