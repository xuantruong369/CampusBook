import type {
  AccountRequestStatus,
  BookingStatus,
  UserStatus,
} from "@/constants";

export interface AccountRequest {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string | null;
  department: string | null;
  status: AccountRequestStatus;
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export const statusConfig: Record<
  AccountRequestStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Chờ xử lý",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  APPROVED: {
    label: "Đã phê duyệt",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  REJECTED: {
    label: "Đã từ chối",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

export const userStatusConfig: Record<
  UserStatus,
  { label: string; className: string }
> = {
  ACTIVE: {
    label: "Đang hoạt động",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  INACTIVE: {
    label: "Đã khóa",
    className: "border-red-200 bg-red-50 text-red-700",
  },
};

export const bookingStatusConfig: Record<
  BookingStatus,
  { label: string; className: string }
> = {
  PENDING: {
    label: "Chờ xác nhận",
    className: "border-amber-200 bg-amber-50 text-amber-700",
  },
  CONFIRMED: {
    label: "Đã xác nhận",
    className: "border-emerald-200 bg-emerald-50 text-emerald-700",
  },
  REJECTED: {
    label: "Bị từ chối",
    className: "border-red-200 bg-red-50 text-red-700",
  },
  CANCELLED: {
    label: "Đã hủy",
    className: "border-gray-200 bg-gray-50 text-gray-600",
  },
};
