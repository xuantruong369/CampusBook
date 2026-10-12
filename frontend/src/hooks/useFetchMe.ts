import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";

export function useFetchMe() {
  const [loading, setLoading] = useState(false);
  const setUser = useAuthStore((state) => state.setUser);

  const fetchMe = async () => {
    try {
      setLoading(true);

      const dataUser = await authService.me();
      setUser(dataUser.data);
      console.log(
        "fetchMe----------------------: " +
          JSON.stringify(dataUser.data, null, 2),
      );
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    fetchMe,
  };
}
