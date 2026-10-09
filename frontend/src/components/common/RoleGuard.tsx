import { Navigate, Outlet } from "react-router-dom";
import { ROUTES } from "@/constants";
import type { UserRole } from "@/constants";
import { useAuthStore } from "@/stores/auth.store";

interface RoleGuardProps {
  allowedRole: UserRole;
}

export function RoleGuard({ allowedRole }: RoleGuardProps) {
  // const user = useAuthStore((state) => state.user);

  // if (!user) {
  //   return <Navigate to={ROUTES.LOGIN} replace />;
  // }

  // if (user.role !== allowedRole) {
  //   return <Navigate to={ROUTES.FORBIDDEN} replace />;
  // }

  return <Outlet />;
}
