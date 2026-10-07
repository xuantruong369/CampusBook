import { api } from "@/lib/api";
import type { LoginFormData } from "@/schemas/auth.schema";
import type {
  RequestAccountRequest,
  RequestAccountResponse,
} from "@/types/auth";
import type { User } from "@/types/user";

interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    accessToken: string;
    user: User;
  };
}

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

  async me(): Promise<User> {
    const response = await api.get("/auth/me");

    return response.data;
  },
};
