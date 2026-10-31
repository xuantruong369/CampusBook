import { ROUTES, USER_ROLE } from "@/constants";
import type { LoginFormData } from "@/schemas";
import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { getAuthErrorMessage } from "@/utils/getAuthErrorMessage";

export function useLogin() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (data: LoginFormData) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.login(data);
      const loginData = response.data;

      if (!loginData) {
        throw new Error("Thông tin đăng nhập không có trong phản hồi.");
      }

      const user = loginData.user;

      setAuth(user, loginData.accessToken);

      if (user.role === USER_ROLE.LECTURER) {
        navigate(ROUTES.LECTURER.HOME, { replace: true });
        return;
      }

      if (user.role === USER_ROLE.ADMIN) {
        navigate(ROUTES.ADMIN.HOME, { replace: true });
        return;
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(getAuthErrorMessage(error.response?.data?.message));
      } else {
        setError("Đã xảy ra lỗi, Vui lòng thử lại");
        console.log(error);
      }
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
