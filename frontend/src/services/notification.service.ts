import { api } from "@/lib/api";
import type {
  GetNotificationsRequest,
  GetNotificationsResponse,
  NotificationReadResponse,
} from "@/types/api/notification";

export const notificationService = {
  async getNotifications(
    query: GetNotificationsRequest,
  ): Promise<GetNotificationsResponse> {
    const response = await api.get("/notifications", {
      params: query,
    });

    return response.data;
  },

  async notificationRead(id: string): Promise<NotificationReadResponse> {
    const response = await api.patch<NotificationReadResponse>(
      `/notifications/${id}/read`,
    );

    return response.data;
  },
};
