import { isAxiosError } from "axios"

import type { ApiErrorBody } from "@/types/api"

/** Turns anything thrown by the API layer into a message fit for a toast. */
export function getErrorMessage(
  err: unknown,
  fallback = "Something went wrong"
): string {
  if (isAxiosError<ApiErrorBody>(err)) {
    if (!err.response) {
      return "Cannot reach the server. Is the backend running?"
    }

    const { message, explanation } = err.response.data ?? {}

    if (Array.isArray(explanation) && explanation.length > 0) {
      return `${message ?? fallback}: ${explanation.join(", ")}`
    }

    return message ?? fallback
  }

  if (err instanceof Error) return err.message

  return fallback
}
