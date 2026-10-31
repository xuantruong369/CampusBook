import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";

export function useRefresh() {
  const [loading, setLoading] = useState(false);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);

  const refresh = async (): Promise<string> => {
    setLoading(true);

    try {
      const accessToken = await authService.refresh();

      setAccessToken(accessToken);

      return accessToken;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    refresh,
  };
}
