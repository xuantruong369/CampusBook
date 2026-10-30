import { api } from "@/lib/api";
import type {
  ScheduleAvailableRequest,
  ScheduleAvailableResponse,
  ScheduleInuseRequest,
  ScheduleInuseResponse,
  ScheduleListRequest,
  ScheduleListResponse,
} from "@/types/api/schedule";

export const scheduleService = {
  async scheduleAvailable(
    data: ScheduleAvailableRequest,
  ): Promise<ScheduleAvailableResponse> {
    const response = await api.get("/schedule/available", { data: data });

    return response.data;
  },

  async shceduleInuse(
    query: ScheduleInuseRequest,
  ): Promise<ScheduleInuseResponse> {
    const response = await api.get("/schedule/in-use", {
      params: query,
    });

    return response.data;
  },

  async shceduleList(
    query: ScheduleListRequest,
  ): Promise<ScheduleListResponse> {
    const response = await api.get("/schedule", {
      params: query,
    });

    return response.data;
  },
};
