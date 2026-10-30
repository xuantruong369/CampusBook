import { api } from "@/lib/api";
import type {
  RoomCreateRequest,
  RoomCreateResponse,
  RoomDeleteResponse,
  RoomDetailReponse,
  RoomListRequest,
  RoomListResponse,
  RoomUpdateRequest,
  RoomUpdateResponse,
} from "@/types/api/room";

export const roomService = {
  async roomDetail(id: string): Promise<RoomDetailReponse> {
    const response = await api.get(`rooms/${id}`);

    return response.data;
  },

  async roomCreate(body: RoomCreateRequest): Promise<RoomCreateResponse> {
    const response = await api.post("/rooms", body);

    return response.data;
  },

  async roomDelete(id: string): Promise<RoomDeleteResponse> {
    const response = await api.delete(`/rooms/${id}`);

    return response.data;
  },

  async roomList(query: RoomListRequest): Promise<RoomListResponse> {
    const response = await api.get("/rooms", {
      params: query,
    });

    return response.data;
  },

  async roomUpdate(
    id: string,
    body: RoomUpdateRequest,
  ): Promise<RoomUpdateResponse> {
    const response = await api.put(`/rooms/${id}`, body);

    return response.data;
  },
};
