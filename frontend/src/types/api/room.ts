import type {
  FacilityBookingType,
  FacilityStatus,
  FacilityType,
  LocationStatus,
  LocationType,
} from "@/constants";
import type { ApiResponse } from "../api";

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
