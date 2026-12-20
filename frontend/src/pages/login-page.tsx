import { Loader2 } from "lucide-react"
import { useState, type FormEvent } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { AuthShell } from "@/components/layout/auth-shell"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useSignin } from "@/features/auth/hooks/use-auth"
import { ROUTES } from "@/lib/constants"
import { getErrorMessage } from "@/lib/errors"

interface LocationState {
  from?: { pathname: string; search?: string }
  email?: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const state = (useLocation().state as LocationState | null) ?? {}
  const signin = useSignin()
  const [email, setEmail] = useState(state.email ?? "")
  const [password, setPassword] = useState("")

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    signin.mutate(
      { email: email.trim(), password },
      {
        onSuccess: ({ username }) => {
          toast.success(`Welcome back, ${username}!`)
          navigate(
            state.from ? state.from.pathname + (state.from.search ?? "") : ROUTES.home,
            { replace: true }
          )
        },
        onError: (err) => toast.error(getErrorMessage(err, "Couldn't sign you in")),
      }
    )
  }

  return (
    <AuthShell>
      <div className="mb-8 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
        <p className="text-muted-foreground">Sign in to pick up where you left off.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoFocus={!state.email}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={6}
            required
            autoFocus={Boolean(state.email)}
          />
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={signin.isPending}>
          {signin.isPending && <Loader2 className="animate-spin" />}
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        New here?{" "}
        <Link to={ROUTES.signup} className="font-medium text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </AuthShell>
  )
}
