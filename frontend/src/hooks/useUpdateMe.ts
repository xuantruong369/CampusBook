import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import type { UpdateMeRequest } from "@/types/api/auth";
import { getAuthErrorMessage } from "@/utils/getAuthErrorMessage";
import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";

export function useUpdateMe() {
  const setUser = useAuthStore((state) => state.setUser);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateMe = async (data: UpdateMeRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await authService.updateMe(data);
      const user = response.data;

      if (!user) {
        throw new Error("Thông tin người dùng không có trong phản hồi.");
      }

      setUser(user);

      toast.success("Cập nhật thông tin thành công!", {
        description: "Hệ thống đã cập nhật thông tin mới của bạn.",
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMsg = getAuthErrorMessage(error.response?.data?.message);
        setError(errorMsg);
        toast.error(errorMsg || "Cập nhật thông tin thất bại");
      } else {
        setError("Đã xảy ra lỗi, Vui lòng thử lại");
        toast.error("Đã xảy ra lỗi. Vui lòng thử lại");
        console.log(error);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return {
    updateMe,
    isLoading,
    error,
  };
}
