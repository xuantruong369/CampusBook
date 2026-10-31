import { api } from "@/lib/api";
import type {
  GetLecturersRequest,
  GetLecturersResponse,
  LecturerCountResponse,
  UpdateLecturerStatusRequestBody,
  UpdateLecturerStatusResponse,
} from "@/types/api/lecturer";

export const lecturerService = {
  async getLecturers(
    query: GetLecturersRequest,
  ): Promise<GetLecturersResponse> {
    const response = await api.get("/lecturers", {
      params: query,
    });

    return response.data;
  },

  async updateLecturerStatus(
    id: string,
    body: UpdateLecturerStatusRequestBody,
  ): Promise<UpdateLecturerStatusResponse> {
    const response = await api.patch<UpdateLecturerStatusResponse>(
      `/lecturers/${id}/status`,
      body,
    );

    return response.data;
  },

  async getLecturerCount(): Promise<LecturerCountResponse> {
    const response = await api.get("/lecturers/counts");

    return response.data;
  },
};
