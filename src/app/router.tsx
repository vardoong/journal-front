import { createBrowserRouter } from "react-router-dom";
import LoginPage from "@/pages/login";
import HomePage from "@/pages/home";
import ProtectedRoute from "@/app/routes/ProtectedRoute";
import AppLayout from "@/app/layouts/AppLayout";
import MembersPage from "@/pages/members";
import NoticesPage from "@/pages/notices";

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
      { path: "notices", element: <NoticesPage /> },
    ],
  },
]);