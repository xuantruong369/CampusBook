import type { BookingStatus, FacilityType } from "@/constants";
import type { ApiResponse, PaginationInfo } from "../api";

export interface Facility {
  id: string;
  code: string;
  name: string;
}

export interface Booking {
  id: string;
  facility: Facility;
  startAt: string;
  endAt: string;
  purpose: string;
  status: BookingStatus;
  createdAt: string;
}

export interface CreateBookingRequest {
  facilityId: string;
  startAt: string;
  endAt: string;
  prupose: string;
}

export interface CreateBookingData {
  id: string;
  status: BookingStatus;
  facilityId: string;
  userId: string;
  startAt: string;
  endAt: string;
  purpose: string;
  createdAt: string;
}

export type GetBookingHistoryResponse = ApiResponse<Booking[]>;
export type CreateBookingResponse = ApiResponse<CreateBookingData>;

export interface BookingStatusCountData {
  total: number;
  pending: number;
  confirmed: number;
  rejected: number;
  cancelled: number;
}

export type BookingStatusCountResponse = ApiResponse<BookingStatusCountData>;

// Booking List
export interface GetBookingsRequest {
  status?: BookingStatus;
  page?: string;
  limit?: string;
}

export interface BookingItem {
  id: string;
  status: BookingStatus;
  purpose: string;
  startAt: string;
  endAt: string;
  createdAt: string;

  user: {
    id: string;
    fullName: string;
    email: string;
  };

  facility: {
    id: string;
    code: string;
    name: string;
  };
}

export interface BookingItemData {
  items: BookingItem[];
  pagination: PaginationInfo;
}

export type GetBookingsResponse = ApiResponse<BookingItemData>;

// Booking detail

export interface BookingDetailData {
  id: string;
  status: BookingStatus;
  purpose: string;
  startAt: string;
  endAt: string;
  createdAt: string;
  approvedAt: string;
  rejectionReason: string;
  user: {
    id: string;
    employeeCode: string;
    fullName: string;
    email: string;
    department: string;
  };
  facility: {
    id: string;
    code: string;
    name: string;
    capacity: string;
    type: FacilityType;
  };
  approvedBy: string;
}

export type BookingDetailResponse = ApiResponse<BookingDetailData>;

// Booking approve

export interface ApproveBookingData {
  id: string;
  status: BookingStatus;
  approvedBy: string;
  approvedAt: string;
}

export type ApproveBookingResponse = ApiResponse<ApproveBookingData>;

// Booking reject

export interface RejectAccountRequestBody {
  reason: string;
}

export interface RejectBookingData {
  id: string;
  status: BookingStatus;
  rejectionReason: string;
}

export type RejectBookingResponse = ApiResponse<RejectBookingData>;
