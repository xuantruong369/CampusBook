import { api } from "@/lib/api";
import type { RoomDetailReponse } from "@/types/api/room";

export const roomService = {
  async roomDetail(id: string): Promise<RoomDetailReponse> {
    const response = await api.get(`rooms/${id}`);

    return response.data;
  },
};
