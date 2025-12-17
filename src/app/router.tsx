import { createBrowserRouter } from "react-router-dom";
import LoginPage from "@/pages/login";
import HomePage from "@/pages/home";
import ProtectedRoute from "@/app/routes/ProtectedRoute";
import AppLayout from "@/app/layouts/AppLayout";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [{ index: true, element: <HomePage /> }],
  },
]);