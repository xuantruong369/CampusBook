import type { BookingStatus } from "@/constants";
import type { ApiResponse } from "../api";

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
