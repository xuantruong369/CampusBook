export const USER_ROLE = {
  LECTURER: "LECTURER",
  ADMIN: "ADMIN",
} as const;
export type UserRole = (typeof USER_ROLE)[keyof typeof USER_ROLE];

export const USER_STATUS = {
  ACTIVE: "ACTIVE",
  INACTIVE: "INACTIVE",
} as const;
export type UserStatus = (typeof USER_STATUS)[keyof typeof USER_STATUS];

export const ACCOUNT_REQUEST_STATUS = {
  PENDING: "PENDING",
  APPROVED: "APPROVED",
  REJECTED: "REJECTED",
} as const;
export type AccountRequestStatus =
  (typeof ACCOUNT_REQUEST_STATUS)[keyof typeof ACCOUNT_REQUEST_STATUS];
