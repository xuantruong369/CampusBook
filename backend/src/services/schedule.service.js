import * as scheduleRepository from "../repositories/schedule.repository.js";
import ApiError from "../errors/ApiError.js";

const mapSchedule = (booking) => ({
  bookingId: booking.id,

  facility: {
    id: booking.facility.id,
    code: booking.facility.code,
    name: booking.facility.name,
  },

  user: {
    id: booking.user.id,
    fullName: booking.user.fullName,
  },

  startAt: booking.startAt.toISOString(),
  endAt: booking.endAt.toISOString(),
  purpose: booking.purpose,
  status: booking.status,
});

export const getSchedule = async (query) => {
  const { from, to, facilityId, status } = query;

  if (facilityId) {
    const facility = await scheduleRepository.findFacilityById(facilityId);

    if (!facility) {
      throw new ApiError(404, "Facility not found");
    }
  }

  const bookings = await scheduleRepository.findSchedule({
    rangeStart: from,
    rangeEnd: to,
    facilityId,
    status,
  });

  return bookings.map(mapSchedule);
};
