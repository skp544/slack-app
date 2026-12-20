# Slack App – frontend

React client for the [`backend`](../backend) in this repo: workspaces, channels and real-time chat.

**Stack:** Vite · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui (Radix) · React Router · TanStack Query · Zustand · Axios · socket.io-client

## Running it

```bash
# 1. backend (from ../backend) – needs MongoDB + Redis, see its .env
pnpm dev

# 2. frontend
pnpm install
pnpm dev          # http://localhost:5173
```

Vite proxies `/api` and `/socket.io` to the backend (default `http://localhost:3006`), so there is no CORS to configure.
If your backend runs elsewhere: `VITE_BACKEND_URL=http://localhost:4000 pnpm dev`.

| Script | What it does |
| --- | --- |
| `pnpm dev` | dev server with HMR |
| `pnpm build` | type-check + production build into `dist/` |
| `pnpm lint` | oxlint |

Optional env vars (see `.env.example`): `VITE_BACKEND_URL` (dev proxy target), `VITE_API_URL` and `VITE_SOCKET_URL` (when the built app is hosted on a different origin than the API).

## Project structure

```
src/
├── app/            providers (query client, theme, toaster, tooltips) and the router
├── api/            axios client + one module per backend resource (auth, workspace, channel, member, message)
├── components/
│   ├── ui/         shadcn/ui components (generated – `pnpm dlx shadcn@latest add <name>`)
│   ├── layout/     app shell, workspace rail, channel sidebar, route guards, auth layout
│   └── common/     small shared pieces (avatar, empty state, copy button, connection badge…)
├── features/       one folder per domain, each with its own components/ and hooks/
│   ├── auth/       sign in / sign up / log out
│   ├── workspace/  list, create, settings, members, join-code lookup
│   ├── channel/    channel list and creation
│   └── chat/       message list/composer, socket connection, realtime cache updates
├── pages/          route components (thin: compose features)
├── stores/         zustand: auth (persisted), socket status, chat (active channel, unread), theme (persisted), ui
├── lib/            socket client, query client/keys, constants, error + date helpers, jwt decode
└── types/          API types
```

**Where things live, by responsibility**

- *Server state* (workspaces, channels, messages) is TanStack Query. Hooks live in `features/*/hooks`; keys are in `lib/query-keys.ts`.
- *Client state* is Zustand and stays small: who is signed in, socket status, unread counts, theme.
- *Realtime*: `features/chat/hooks/use-socket.ts` opens one authenticated socket per session, joins the channel rooms of the open workspace, and writes incoming messages straight into the query cache.

## How it talks to the backend

- REST: `x-access-token: <jwt>` header, added by an axios interceptor. A `401` on an authenticated call signs the user out.
- Socket: the JWT is sent in the handshake (`auth.token`). Events: `joinChannel`, `newMessage`, `newMessageReceived`.
- The sign-in response has no user id, so it is read from the JWT payload.

## Things the backend dictates

- **Joining a workspace** isn't self-service: an admin adds a member by **user ID** (profile menu → *Copy my user ID*). The "Join code" button only opens workspaces you already belong to, because that is all `GET /workspace/join/:code` allows.
- Messages are paginated newest-first; the UI reverses them and offers "Load older messages".
