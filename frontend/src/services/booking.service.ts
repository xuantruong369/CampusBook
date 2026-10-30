import { api } from "@/lib/api";
import type {
  CreateBookingRequest,
  CreateBookingResponse,
  GetBookingHistoryResponse,
} from "@/types/api/booking";

export const bookingService = {
  async bookingHistory(): Promise<GetBookingHistoryResponse> {
    const response = await api.get("/bookings/my");

    return response.data;
  },

  async cancelBooking(
    id: string,
  ): Promise<{ success: boolean; message: string }> {
    const response = await api.patch(`/bookings/${id}/cancel`);

    return response.data;
  },

  async createBooking(
    data: CreateBookingRequest,
  ): Promise<CreateBookingResponse> {
    const response = await api.post("/bookings", data);

    return response.data;
  },
};
