import { findInUseBookings } from "../repositories/schedule-inuse.repository.js";

export const getInUseFacilities = async () => {
  // Chụp giờ hệ thống một lần; dùng cùng mốc cho cả hai điều kiện.
  const currentTime = new Date();
  const bookings = await findInUseBookings(currentTime);
  return bookings.map((booking) => ({
    bookingId: booking.id,
    facility: booking.facility,
    user: booking.user,
    startAt: booking.startAt,
    endAt: booking.endAt,
    purpose: booking.purpose,
    status: booking.status,
  }));
};
