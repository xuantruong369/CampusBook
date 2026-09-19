import ApiError from "../errors/ApiError.js";
import {
  findScheduleFacility,
  findScheduleBookings,
} from "../repositories/schedule-list.repository.js";

export const getSchedule = async (filters) => {
  if (filters.facilityId !== undefined) {
    const facility = await findScheduleFacility(filters.facilityId);
    if (!facility) throw new ApiError(404, "Facility not found");
  }
  const bookings = await findScheduleBookings(filters);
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
