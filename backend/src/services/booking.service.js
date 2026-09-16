import { BookingStatus, FacilityStatus, NotificationType } from "@prisma/client";
import ApiError from "../errors/ApiError.js";
import * as bookingRepo from "../repositories/booking.repository.js";
import prisma from "../config/database.js";

export const createBooking = async ({
  userId,
  facilityId,
  startAt,
  endAt,
  purpose,
}) => {
  const startDate = new Date(startAt);
  const endDate = new Date(endAt);

  // Kiểm tra Facility tồn tại
  const facility = await bookingRepo.findFacilityById(facilityId);

  if (!facility) {
    throw new ApiError(404, "Facility not found");
  }

  // Chỉ được đặt Facility đang ACTIVE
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

  // Transaction: tạo Booking + Notification
  const booking = await bookingRepo.createBookingWithNotification({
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

export const approveBooking = async (bookingId, approverId) => {
  const booking = await bookingRepo.findBookingById(bookingId);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new ApiError(400, "Only pending bookings can be approved");
  }

  return prisma.$transaction(async (tx) => {
    const approvedBooking = await bookingRepo.updateBookingApproval(
      bookingId,
      approverId,
      tx,
    );

    await bookingRepo.createNotification(
  {
    userId: booking.userId,
    type: NotificationType.BOOKING_APPROVED,
    title: "Yêu cầu đặt phòng đã được duyệt",
    message: "Yêu cầu đặt phòng của bạn đã được chấp nhận.",
    referenceId: booking.id,
  },
  tx,
);

    return approvedBooking;
  });
};