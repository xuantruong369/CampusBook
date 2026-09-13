import { BookingStatus, FacilityStatus } from "@prisma/client";
import ApiError from "../errors/ApiError.js";
import * as bookingRepo from "../repositories/booking.repository.js";

export const createBooking = async ({
  userId,
  facilityId,
  startAt,
  endAt,
  purpose,
}) => {
  const startDate = new Date(startAt);
  const endDate = new Date(endAt);

  // Kiểm tra thời gian
  if (startDate >= endDate) {
    throw new ApiError(400, "Start time must be before end time");
  }

  // Kiểm tra cơ sở
  const facility = await bookingRepo.findFacilityById(facilityId);

  if (!facility) {
    throw new ApiError(404, "Facility not found");
  }

  // Chỉ được đặt cơ sở đang ACTIVE
  if (facility.status !== FacilityStatus.ACTIVE) {
    throw new ApiError(400, "Facility is not available for booking");
  }

  // Kiểm tra trùng lịch
  const overlappingBooking = await bookingRepo.findOverlappingBooking({
    facilityId,
    startAt: startDate,
    endAt: endDate,
  });

  if (overlappingBooking) {
    throw new ApiError(409, "Facility is already booked for this time");
  }

  // Tạo booking
  const booking = await bookingRepo.createBooking({
    userId,
    facilityId,
    startAt: startDate,
    endAt: endDate,
    purpose,
    status: BookingStatus.PENDING,
  });

  return booking;
};

export const getMyBookings = async (userId) => {
  return await bookingRepo.findBookingsByUserId(userId);
};

export const getAllBookings = async () => {
  return await bookingRepo.findAllBookings();
};

export const getBookingById = async (bookingId) => {
  const booking = await bookingRepo.findBookingById(bookingId);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  return booking;
};