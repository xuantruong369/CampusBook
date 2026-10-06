import { ROUTES, USER_ROLE } from "@/constants";
import type { LoginFormData } from "@/schemas";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

export function useLogin() {
  const navigate = useNavigate();
  const setUser = useAuthStore((state) => state.setUser);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(data);
      const user = response.data.user;

      setUser(user);

      if (user.role === USER_ROLE.LECTURER) {
        navigate(ROUTES.LECTURER.HOME, { replace: true });
        return;
      }

      if (user.role === USER_ROLE.ADMIN) {
        navigate(ROUTES.ADMIN.HOME, { replace: true });
        return;
      }
    } catch (error) {
      console.log(error);
      setError("Đăng nhập thất bại");
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    login,
    isLoading,
    error,
  };
}
