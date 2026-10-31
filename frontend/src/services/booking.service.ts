import { api } from "@/lib/api";
import type {
  GetBookingHistoryResponse,
  GetBookingsRequest,
  GetBookingsResponse,
  RejectAccountRequestBody,
  RejectBookingResponse,
  ApproveBookingResponse,
  BookingDetailResponse,
  BookingStatusCountResponse,
  CreateBookingRequest,
  CreateBookingResponse,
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
  async getBookingStatusCount(): Promise<BookingStatusCountResponse> {
    const response = await api.get("/statistics/bookings");

    return response.data;
  },

  async getBookings(query: GetBookingsRequest): Promise<GetBookingsResponse> {
    const response = await api.get("/bookings", {
      params: query,
    });

    return response.data;
  },

  async getBookingDetail(id: string): Promise<BookingDetailResponse> {
    const response = await api.get(`/bookings/${id}`);

    return response.data;
  },

  async approveBooking(id: string): Promise<ApproveBookingResponse> {
    const response = await api.patch<ApproveBookingResponse>(
      `/bookings/${id}/approve`,
    );

    return response.data;
  },

  async rejectBooking(
    id: string,
    body: RejectAccountRequestBody,
  ): Promise<RejectBookingResponse> {
    const response = await api.patch<RejectBookingResponse>(
      `/bookings/${id}/reject`,
      body,
    );

    return response.data;
  },

  async createBooking(
    data: CreateBookingRequest,
  ): Promise<CreateBookingResponse> {
    const response = await api.post("/bookings", data);

    return response.data;
  },
};
