import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/features/auth/context/AuthContext";

export const PublicRoute = () => {
  const auth = useAuth();

  if (auth.isAuthenticated) return <Navigate to="/" replace />;

  return <Outlet />;
};
