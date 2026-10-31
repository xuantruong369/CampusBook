import { authService } from "@/services/auth.service";
import { useAuthStore } from "@/stores/auth.store";

let initPromise: Promise<void> | null = null;

export function initializeAuth(): Promise<void> {
  if (initPromise) {
    return initPromise;
  }

  initPromise = (async () => {
    let accessToken = useAuthStore.getState().accessToken;

    if (!accessToken) {
      accessToken = await authService.refresh();
      useAuthStore.getState().setAccessToken(accessToken);
      console.log("Gọi refresh");
    }

    if (!useAuthStore.getState().user) {
      const response = await authService.me();

      if (!response.data) {
        throw new Error("Thông tin người dùng không có trong phản hồi.");
      }

      useAuthStore.getState().setUser(response.data);
      console.log("Gọi fetch me");
    }
  })().finally(() => {
    initPromise = null;
  });

  return initPromise;
}
