import type {
  SigninPayload,
  SigninResponse,
  SignupPayload,
  User,
} from "@/types/api"

import { apiClient, unwrap } from "./client"

export const authApi = {
  signup: (payload: SignupPayload) =>
    unwrap<User>(apiClient.post("/users/signup", payload)),

  signin: (payload: SigninPayload) =>
    unwrap<SigninResponse>(apiClient.post("/users/signin", payload)),
}
