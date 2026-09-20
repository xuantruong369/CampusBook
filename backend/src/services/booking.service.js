import prisma from "../config/database.js";
import ApiError from "../errors/ApiError.js";

import {
  BookingStatus,
  FacilityStatus,
  NotificationType,
} from "@prisma/client";

import * as bookingRepo from "../repositories/booking.repository.js";
import { assignAdminId } from "../utils/assignAdminId.js";

export const createBooking = async ({
  userId,
  facilityId,
  startAt,
  endAt,
  purpose,
}) => {
  // BR-002
  const facility = await bookingRepo.findFacilityById(facilityId);

  if (!facility) {
    throw new ApiError(404, "Facility not found");
  }

  // BR-003
  if (facility.status !== FacilityStatus.ACTIVE) {
    throw new ApiError(
      400,
      "Facility is not available for booking",
    );
  }

  // BR-004
  const conflict = await bookingRepo.findOverlappingBooking({
    facilityId,
    startAt,
    endAt,
  });

  if (conflict) {
    throw new ApiError(
      409,
      "Facility is already booked for the selected time",
    );
  }

 return prisma.$transaction(async (tx) => {
  const booking = await bookingRepo.createBooking(
    {
      userId,
      facilityId,
      startAt,
      endAt,
      purpose,
      status: BookingStatus.PENDING,
    },
    tx,
  );

  return booking;
});
};

export const getMyBookings = async (userId) => {
  return await bookingRepo.findBookingsByUserId(userId);
};

export const getBookingList = async ({
  status,
  page,
  limit,
}) => {
  const skip = (page - 1) * limit;

  const { items, totalItems } =
    await bookingRepo.findAllBookings({
      status,
      skip,
      limit,
    });

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

export const getBookingDetail = async (bookingId) => {
  const booking = await bookingRepo.findBookingDetailById(bookingId);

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
    throw new ApiError(
      409,
      "Only pending bookings can be approved",
    );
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