import { QueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      refetchOnWindowFocus: false,
      // Don't retry client errors (401/403/404...): they won't fix themselves
      retry: (failureCount, error) =>
        !(isAxiosError(error) && error.response && error.response.status < 500) &&
        failureCount < 2,
    },
  },
})
