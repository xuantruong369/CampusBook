import { api } from "@/lib/api";
import type {
  GetNotificationsRequest,
  GetNotificationsResponse,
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
};
