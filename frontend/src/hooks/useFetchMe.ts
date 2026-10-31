import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";

export function useFetchMe() {
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);

  const fetchMe = async () => {
    setLoading(true);

    try {
      const response = await authService.me();
      const user = response.data;

      if (!user) {
        throw new Error("Thông tin người dùng không có trong phản hồi.");
      }

      setUser(user);

      return user;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    fetchMe,
  };
}
