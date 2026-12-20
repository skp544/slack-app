import { lazy, Suspense } from "react"
import { createBrowserRouter } from "react-router-dom"

import { PageLoader } from "@/components/common/page-loader"
import { AppShell } from "@/components/layout/app-shell"
import { GuestRoute, ProtectedRoute } from "@/components/layout/route-guards"

// Each page is its own chunk, so the login screen doesn't ship the chat UI
const LoginPage = lazy(() => import("@/pages/login-page"))
const SignupPage = lazy(() => import("@/pages/signup-page"))
const HomePage = lazy(() => import("@/pages/home-page"))
const WorkspaceLayout = lazy(() => import("@/pages/workspace-layout"))
const WorkspaceIndexPage = lazy(() => import("@/pages/workspace-index-page"))
const ChannelPage = lazy(() => import("@/pages/channel-page"))
const NotFoundPage = lazy(() => import("@/pages/not-found-page"))

const page = (element: React.ReactNode) => (
  <Suspense fallback={<PageLoader />}>{element}</Suspense>
)

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: "/login", element: page(<LoginPage />) },
      { path: "/signup", element: page(<SignupPage />) },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppShell />,
        children: [
          { index: true, element: page(<HomePage />) },
          {
            path: "w/:workspaceId",
            element: page(<WorkspaceLayout />),
            children: [
              { index: true, element: page(<WorkspaceIndexPage />) },
              { path: "c/:channelId", element: page(<ChannelPage />) },
            ],
          },
        ],
      },
    ],
  },
  { path: "*", element: page(<NotFoundPage />) },
])
