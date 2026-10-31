import axios, { AxiosError } from "axios";
import { env } from "@/config/env";
import { useAuthStore } from "@/stores/auth.store";
import { authService } from "@/services/auth.service";

export const api = axios.create({
  baseURL: env.apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

let refreshPromise: Promise<string> | null = null;

const excludedAuthPaths = [
  "/auth/login",
  "/auth/request-account",
  "/auth/refresh",
];

api.interceptors.request.use((config) => {
  const accessToken = useAuthStore.getState().accessToken;

  if (accessToken) {
    config.headers.set("Authorization", `Bearer ${accessToken}`);
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config;

    if (!originalRequest) {
      return Promise.reject(error);
    }

    const isExcludedAuthRequest = excludedAuthPaths.some((path) =>
      originalRequest.url?.includes(path),
    );

    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.skipAuthRefresh ||
      isExcludedAuthRequest
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    try {
      if (!refreshPromise) {
        refreshPromise = authService.refresh().finally(() => {
          refreshPromise = null;
        });
      }

      const newAccessToken = await refreshPromise;

      useAuthStore.getState().setAccessToken(newAccessToken);

      originalRequest.headers.set("Authorization", `Bearer ${newAccessToken}`);

      return api(originalRequest);
    } catch (refreshError) {
      const status = axios.isAxiosError(refreshError)
        ? refreshError.response?.status
        : undefined;

      if (status === 401 || status === 403) {
        useAuthStore.getState().clearAuth();
      }

      return Promise.reject(refreshError);
    }
  },
);
