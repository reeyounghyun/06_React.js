import { Navigate, Outlet, useLocation } from "react-router";
import useAuthStore from "../store/useAuthStore";

export default function RequireAuth() {
  const user = useAuthStore((s) => s.user);
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
