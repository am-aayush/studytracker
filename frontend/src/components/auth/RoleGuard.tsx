import { Navigate, Outlet } from "react-router-dom";
import type { Role } from "@/types";
import { getDefaultRouteForRole, useAuthStore } from "@/store/authStore";

interface RoleGuardProps {
  allowedRole: Role;
}

export function RoleGuard({ allowedRole }: RoleGuardProps) {
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm font-medium text-slate-500">
        Loading workspace...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== allowedRole) {
    return <Navigate to={getDefaultRouteForRole(user.role)} replace />;
  }

  return <Outlet />;
}
