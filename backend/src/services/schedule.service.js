import { findInUseBookings } from "../repositories/schedule.repository.js";

export const getInUseFacilities = async ({ startAt, endAt }) => {
  const bookings = await findInUseBookings(startAt, endAt);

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
