import type { NotificationType } from "@/constants";
import type { ApiResponse, PaginationInfo } from "../api";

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

export interface NotificationListData {
  items: NotificationItem[];
  pagination: PaginationInfo;
}

export type GetNotificationsResponse = ApiResponse<NotificationListData>;

// notification read
export interface NotificationReadData {
  id: string;
  isRead: boolean;
}

export type NotificationReadResponse = ApiResponse<NotificationReadData>;
