import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import axios from "axios";
import { ROUTES } from "@/constants";
import { useAuthStore } from "@/stores/auth.store";
import { initializeAuth } from "@/services/auth-init.service";

type InitStatus = "loading" | "authenticated" | "unauthenticated" | "error";

export function ProtectedRoute() {
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const [status, setStatus] = useState<InitStatus>("loading");
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      setStatus("loading");

      try {
        await initializeAuth();

        if (!cancelled) {
          setStatus("authenticated");
        }
      } catch (error) {
        if (cancelled) {
          return;
        }

        const httpStatus = axios.isAxiosError(error)
          ? error.response?.status
          : undefined;

        if (httpStatus === 401 || httpStatus === 403) {
          clearAuth();
          setStatus("unauthenticated");
          return;
        }

        setStatus("error");
      }
    };

    void init();

    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  if (status === "loading") {
    return <div>Đang khôi phục phiên đăng nhập...</div>;
  }

  if (status === "unauthenticated") {
    return <Navigate to={ROUTES.LOGIN} replace />;
  }

  if (status === "error") {
    return (
      <div>
        <p>Không thể kết nối để xác minh phiên đăng nhập.</p>
        <button onClick={() => setRetryKey((key) => key + 1)}>Thử lại</button>
      </div>
    );
  }

  return <Outlet />;
}
