import type { UserStatus } from "@/constants";
import type { ApiResponse, PaginationInfo } from "../api";

// Lecturer List

export interface LecturerItem {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  department: string | null;
  status: UserStatus;
}

export interface LecturerItemData {
  items: LecturerItem[];
  pagination: PaginationInfo;
}

export const EmployeeSortField = {
  FULL_NAME: "fullName",
  EMPLOYEE_CODE: "employeeCode",
  CREATED_AT: "createdAt",
} as const;

export type EmployeeSortField =
  (typeof EmployeeSortField)[keyof typeof EmployeeSortField];

export const SortOrder = {
  ASC: "asc",
  DESC: "desc",
} as const;

export type SortOrder = (typeof SortOrder)[keyof typeof SortOrder];

export interface GetLecturersRequest {
  page?: string;
  limit?: string;
  search?: string;
  status?: UserStatus;
  department?: string;
  sortBy?: EmployeeSortField;
  sortOrder?: SortOrder;
}

export type GetLecturersResponse = ApiResponse<LecturerItemData>;

// Update Lecturer Status

export interface UpdateLecturerStatusRequestBody {
  status: UserStatus;
}

export interface UpdateLecturerStatusData {
  id: string;
  status: UserStatus;
}

export type UpdateLecturerStatusResponse =
  ApiResponse<UpdateLecturerStatusData>;

// Lecturer Count

export interface LecturerCountData {
  ACTIVE: number;
  INACTIVE: number;
  total: number;
}

export type LecturerCountResponse = ApiResponse<LecturerCountData>;
