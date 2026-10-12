import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";
import { useState } from "react";

export function useRefresh() {
  const [loading, setLoading] = useState(false);
  const { setAccessToken } = useAuthStore();

  const refresh = async () => {
    try {
      setLoading(true);

      const accessToken = await authService.refresh();

      console.log(`UseRefresh: ${accessToken}`);

      setAccessToken(accessToken);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    refresh,
  };
}
