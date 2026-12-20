/** Envelope used by every successful backend response. */
export interface ApiResponse<T> {
  success: true
  message: string
  data: T
}

/** Envelope used by every failed backend response. */
export interface ApiErrorBody {
  success: false
  message: string
  explanation?: string | string[]
}

export type Role = "admin" | "member"

export interface User {
  _id: string
  username: string
  email: string
  avatar?: string
}

/** The signed-in user, as kept in the auth store. */
export interface AuthUser {
  id: string
  username: string
  email: string
  avatar?: string
}

export interface SignupPayload {
  username: string
  email: string
  password: string
}

export interface SigninPayload {
  email: string
  password: string
}

export interface SigninResponse {
  username: string
  email: string
  avatar?: string
  token: string
}

export interface WorkspaceMember {
  _id: string
  /** Populated on `GET /workspace`; a plain id string in other responses. */
  memberId: User | string
  role: Role
}

export interface Workspace {
  _id: string
  name: string
  description?: string
  joinCode: string
  members: WorkspaceMember[]
  /** Channel ids on `GET /workspace`. */
  channels: string[]
  createdAt: string
  updatedAt: string
}

export interface Channel {
  _id: string
  name: string
  workspaceId: string | { _id: string; name: string }
  createdAt: string
  updatedAt: string
}

export interface Message {
  _id: string
  body: string
  image?: string
  channelId: string
  /** Populated over REST; a plain id string for messages pushed over the socket. */
  senderId: User | string
  workspaceId: string
  createdAt: string
  updatedAt: string
}

/** Ack payload of socket events. */
export interface SocketAck<T = unknown> {
  success: boolean
  message: string
  statusCode?: number
  explanation?: string | string[]
  data?: T
}
