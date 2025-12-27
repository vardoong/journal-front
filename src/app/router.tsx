import { createBrowserRouter } from "react-router-dom";
import LoginPage from "@/pages/login";
import HomePage from "@/pages/home";
import ProtectedRoute from "@/app/routes/ProtectedRoute";
import AppLayout from "@/app/layouts/AppLayout";
import MembersPage from "@/pages/members";
import MemberDetailPage from "@/pages/members/MemberDetailPage";
import NoticesPage from "@/pages/notices";
import NoticeCreatePage from "@/pages/notices/new";
import NoticeDetailPage from "@/pages/notices/detail";
import NoticeEditPage from "@/pages/notices/edit";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: "members", element: <MembersPage /> },
      { path: "members/:memberId", element: <MemberDetailPage /> },

      { path: "notices", element: <NoticesPage /> },
      { path: "notices/new", element: <NoticeCreatePage /> },
      { path: "notices/:noticeId", element: <NoticeDetailPage /> },
      { path: "notices/:noticeId/edit", element: <NoticeEditPage /> },
    ],
  },
]);