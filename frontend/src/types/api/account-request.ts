import type { AccountRequestStatus, UserRole, UserStatus } from "@/constants";
import type { ApiResponse, PaginationInfo } from "../api";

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

export interface GetAccountRequestsRequest {
  page?: string;
  limit?: string;
  status?: AccountRequestStatus;
  search?: string;
}
export interface AccountRequestItem {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  department: string;
  status: AccountRequestStatus;
  createdAt: string;
}

export interface AccountRequestListData {
  items: AccountRequestItem[];
  pagination: PaginationInfo;
}

export type GetAccountRequestsResponse = ApiResponse<AccountRequestListData>;

export interface AccountRequestCountData {
  PENDING: number;
  APPROVED: number;
  REJECTED: number;
  total: number;
}

export type AccountRequestCountResponse = ApiResponse<AccountRequestCountData>;
