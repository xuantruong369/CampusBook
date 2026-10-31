import { api } from "@/lib/api";
import type { LoginFormData } from "@/schemas/auth.schema";
import type { ApiResponse } from "@/types/api";
import type {
  ChangePasswordRequest,
  LoginResponse,
  RequestAccountRequest,
  RequestAccountResponse,
  UpdateMeRequest,
  UpdateMeResponse,
  UserMeResponse,
} from "@/types/api/auth";

export const authService = {
  async login(data: LoginFormData): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>("/auth/login", data);

    return response.data;
  },

  async requestAccount(
    data: RequestAccountRequest,
  ): Promise<RequestAccountResponse> {
    const response = await api.post<RequestAccountResponse>(
      "/auth/request-account",
      data,
    );

    return response.data;
  },

  async logout(): Promise<void> {
    await api.post("/auth/logout");
  },

  async me(): Promise<UserMeResponse> {
    const response = await api.get("/users/me");

    return response.data;
  },

  async refresh(): Promise<string> {
    const response = await api.post("/auth/refresh");

    return response.data.data.accessToken;
  },

  async changePassword(data: ChangePasswordRequest): Promise<ApiResponse> {
    const response = await api.patch("/auth/change-password", data);

    return response.data;
  },

  async updateMe(data: UpdateMeRequest): Promise<UpdateMeResponse> {
    const response = await api.patch("users/me", data);

    return response.data;
  },
};
