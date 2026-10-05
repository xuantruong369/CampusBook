export const LOCATION_TYPE = {
  BUILDING: "BUILDING",
  OUTDOOR: "OUTDOOR",
} as const;
export type LocationType = (typeof LOCATION_TYPE)[keyof typeof LOCATION_TYPE];

export const LOCATION_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;
export type LocationStatus =
  (typeof LOCATION_STATUS)[keyof typeof LOCATION_STATUS];

export const FACILITY_BOOKING_TYPE = {
  AUTO: "AUTO",
  APPROVAL: "APPROVAL",
} as const;
export type FacilityBookingType =
  (typeof FACILITY_BOOKING_TYPE)[keyof typeof FACILITY_BOOKING_TYPE];

export const FACILITY_STATUS = {
  ACTIVE: "ACTIVE",
  MAINTENANCE: "MAINTENANCE",
  INACTIVE: "INACTIVE",
} as const;
export type FacilityStatus =
  (typeof FACILITY_STATUS)[keyof typeof FACILITY_STATUS];

export const FACILITY_TYPE = {
  CLASSROOM: "CLASSROOM",
  LAB: "LAB",
  HALL: "HALL",
  FOOTBALL_FIELD: "FOOTBALL_FIELD",
  BADMINTON_COURT: "BADMINTON_COURT",
  BASKETBALL_COURT: "BASKETBALL_COURT",
  OTHER: "OTHER",
} as const;
export type FacilityType = (typeof FACILITY_TYPE)[keyof typeof FACILITY_TYPE];
