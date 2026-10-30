import type { BookingStatus, FacilityStatus } from "@/constants";
import type { ApiResponse } from "../api";

export interface ScheduleAvailableRequest {
  startAt: string;
  endAt: string;
}

export interface ScheduleAvailableData {
  id: string;
  code: string;
  name: string;
  capacity: number;
  status: FacilityStatus;
}

export type ScheduleAvailableResponse = ApiResponse<ScheduleAvailableData>;

// Schedule inuse

export interface ScheduleInuseRequest {
  startAt?: string;
  endAt?: string;
}

export interface ScheduleInuseData {
  bookingId: string;
  facility: {
    id: string;
    code: string;
    name: string;
  };
  user: {
    id: string;
    fullName: string;
  };
  startAt: string;
  endAt: string;
  purpose: string;
  status: BookingStatus;
}

export type ScheduleInuseResponse = ApiResponse<ScheduleInuseData>;

// Schedule list

export interface ScheduleListRequest {
  from?: string;
  to?: string;
  facilityId?: string;
  status?: BookingStatus;
}

export interface ScheduleListData {
  bookingId: string;
  facility: {
    id: string;
    code: string;
    name: string;
  };
  user: {
    id: string;
    fullName: string;
  };

  startAt: string;
  endAt: string;
  purpose: string;
  status: BookingStatus;
}

export type ScheduleListResponse = ApiResponse<ScheduleListData>;
