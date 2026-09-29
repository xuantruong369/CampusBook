import * as scheduleRepository from "../repositories/schedule.repository.js";

export const getAvailableSchedules = async ({ startAt, endAt }) => {
  const facilities = await scheduleRepository.findAvailableFacilities(
    startAt,
    endAt,
  );

  return {
    startAt,
    endAt,
    facilities,
  };
};

export const getInUseFacilities = async ({ startAt, endAt }) => {
  const bookings = await scheduleRepository.findInUseBookings(startAt, endAt);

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
