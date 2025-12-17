import type { ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { getTokens } from "@/features/auth/token";

interface Props {
  children: ReactNode;
}

export default function ProtectedRoute({ children }: Props) {
  if (!getTokens()) return <Navigate to="/login" replace />;

  return <>{children}</>;
}