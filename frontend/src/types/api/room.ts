import type {
  FacilityBookingType,
  FacilityStatus,
  FacilityType,
  LocationStatus,
  LocationType,
} from "@/constants";
import type { ApiResponse, PaginationInfo } from "../api";
import type { string } from "zod";

export interface LocationInfo {
  id: string;
  code: string;
  name: string;
  type: LocationType;
  status: LocationStatus;
  description: string;
}

export interface FloorInfo {
  id: string;
  name: string;
  quanity: number;
  description: string;
}

export interface EquipmentInfo {
  id: string;
  name: string;
  quantity: number;
  description: string;
}

export interface RoomDetailData {
  id: string;
  code: string;
  name: string;
  type: FacilityType;
  capacity: number;
  bookingType: FacilityBookingType;
  status: FacilityStatus;
  description: string;
  location: LocationInfo;
  floor: FloorInfo;
  equipments: EquipmentInfo[];
}

export type RoomDetailReponse = ApiResponse<RoomDetailData>;

// Room Create
export interface RoomCreateRequest {
  locationId: string;
  floorId?: string | null;
  code: string;
  name: string;
  type: FacilityType;
  capacity?: number;
  bookingType: FacilityBookingType;
  description?: string | null;
}

export interface RoomCreateData {
  id: string;
  locationId: string;
  floorId: string;
  code: string;
  name: string;
  type: FacilityType;
  capacity: number;
  status: FacilityStatus;
  description: string;
  createAt: string;
  updateAt: string;
}

export type RoomCreateResponse = ApiResponse<RoomCreateData>;

// Room Delete
export interface RoomDeleteData {
  roomId: string;
  status: FacilityStatus;
  cancelledBookingCount: number;
}

export type RoomDeleteResponse = ApiResponse<RoomDeleteData>;

// Room List
export interface RoomListRequest {
  page?: string;
  limit?: string;
  keyword?: string;
  status?: FacilityStatus;
}

export interface RoomListItem {
  id: string;
  name: string;
  status: FacilityStatus;
}

export interface RoomListData {
  rooms: RoomListItem[];
  pagination: PaginationInfo;
}

export type RoomListResponse = ApiResponse<RoomListData>;

// Room Update
export interface RoomUpdateRequest {
  locationId?: string;
  floorId?: string;
  code?: string;
  name?: string;
  type?: FacilityType;
  capacity?: number;
  bookingType?: FacilityBookingType;
  status?: FacilityStatus;
  description?: string | null;
}

export interface RoomUpdateData {
  id: string;
  locationId: string;
  floorId: string;
  code: string;
  name: string;
  type: FacilityType;
  capacity: number;
  bookingType: FacilityBookingType;
  status: FacilityStatus;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type RoomUpdateResponse = ApiResponse<RoomUpdateData>;
