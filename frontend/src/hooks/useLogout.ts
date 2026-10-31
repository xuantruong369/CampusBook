import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { getAuthErrorMessage } from "@/utils/getAuthErrorMessage";
import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";

export function useLogout() {
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const logout = async () => {
    setIsLoading(true);
    setError(null);

    await authService.logout();

    toast.success("Đăng xuất thành công!", {
      description: "Hệ thống đã xóa thông tin đăng nhập của bạn.",
    });

    try {
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setError(getAuthErrorMessage(error.response?.data?.message));
      } else {
        setError("Đã xảy ra lỗi, Vui lòng thử lại");
        console.log(error);
      }
    } finally {
      clearAuth();
      setIsLoading(false);
    }
  };

  return {
    logout,
    isLoading,
    error,
  };
}
