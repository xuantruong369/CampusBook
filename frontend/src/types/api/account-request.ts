import type { AccountRequestStatus, UserRole, UserStatus } from "@/constants";
import type { ApiResponse } from "../api";

export interface AccountRequestDetail {
  id: string;
  status: AccountRequestStatus;
  reviewedBy: string;
  reviewedAt: string;
}

export interface UserDetail {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  mustChangePassword: boolean;
}

export interface EmailStatus {
  sent: boolean;
}

export interface ApproveAccountRequestData {
  accountRequest: AccountRequestDetail;
  user: UserDetail;
  email: EmailStatus;
}

export type ApproveAccountRequestResponse =
  ApiResponse<ApproveAccountRequestData>;

export interface AccountRequestDetailResponse {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  status: AccountRequestStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export type GetAccountRequestDetailResponse =
  ApiResponse<AccountRequestDetailResponse>;

export interface RejectAccountRequestBody {
  rejectionReason: string;
}

export interface RejectedAccountRequestData {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  department: string;
  status: AccountRequestStatus;
  reviewedBy: string;
  reviewedAt: string;
  rejectionReason: string;
  createdAt: string;
}

export type RejectAccountRequestResponse =
  ApiResponse<RejectedAccountRequestData>;
