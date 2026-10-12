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

export type GetBookingHistoryResponse = ApiResponse<Booking[]>;
