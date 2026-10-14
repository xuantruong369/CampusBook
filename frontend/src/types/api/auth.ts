import type { ApiResponse } from "../api";
import type { User } from "../user";

export interface RequestAccountRequest {
  employeeCode: string;
  fullName: string;
  email: string;
  phone?: string;
  department?: string;
}

export interface RequestAccountResponse {
  success: boolean;
  message: string;
}

export interface LoginData {
  accessToken: string;
  user: User;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UpdateMeRequest {
  fullName?: string;
  email?: string;
  phone?: string;
  department?: string;
}

export type LoginResponse = ApiResponse<LoginData>;
export type UserMeResponse = ApiResponse<User>;
export type UpdateMeResponse = ApiResponse<User>;
