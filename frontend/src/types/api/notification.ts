import type { NotificationType } from "@/constants";
import type { ApiResponse } from "../api";

export interface GetNotificationsRequest {
  page?: number;
  limit?: number;
  isRead?: boolean;
  type?: NotificationType | string;
}

export interface NotificationItem {
  id: string;
  type: NotificationType | string;
  title: string;
  message: string;
  referenceId: string;
  isRead: boolean;
  createdAt: string;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  totalItems: number;
  totalPages: number;
}

export interface NotificationListData {
  items: NotificationItem[];
  pagination: PaginationInfo;
}

export type GetNotificationsResponse = ApiResponse<NotificationListData>;
