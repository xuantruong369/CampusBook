import prisma from "../config/database.js";
import ApiError from "../errors/ApiError.js";

import {
  BookingStatus,
  FacilityStatus,
  NotificationType,
  FacilityBookingType,
} from "@prisma/client";

import * as bookingRepo from "../repositories/booking.repository.js";
import { assignAdminId } from "../utils/assignAdminId.js";

export const createBooking = async (data, userId) => {
  const facility = await bookingRepo.findFacilityById(data.facilityId);

  if (!facility || facility.status !== FacilityStatus.ACTIVE) {
    throw new ApiError(404, "Facility not found");
  }

  return prisma.$transaction(
    async (tx) => {
      const currentFacility = await bookingRepo.findFacilityById(
        data.facilityId,
        tx,
      );

      if (
        !currentFacility ||
        currentFacility.status !== FacilityStatus.ACTIVE
      ) {
        throw new ApiError(404, "Facility not found");
      }

      const conflict = await bookingRepo.findConflictingBooking(
        data.facilityId,
        data.startAt,
        data.endAt,
        tx,
      );

      if (conflict) {
        throw new ApiError(
          409,
          "Facility is already booked for the selected time",
        );
      }

      if (currentFacility.bookingType === FacilityBookingType.AUTO) {
        const booking = await bookingRepo.createBooking(
          {
            facilityId: data.facilityId,
            userId,
            startAt: data.startAt,
            endAt: data.endAt,
            purpose: data.purpose,
            status: "CONFIRMED",
          },
          tx,
        );

        await bookingRepo.createNotification(
          {
            userId,
            type: "BOOKING_APPROVED",
            title: "Booking approved",
            message: "Your booking has been automatically approved.",
            referenceId: booking.id,
            isRead: false,
          },
          tx,
        );

        return booking;
      }

      if (currentFacility.bookingType === FacilityBookingType.APPROVAL) {
        const admin = await bookingRepo.findActiveAdmin(tx);

        if (!admin) {
          throw new ApiError(
            503,
            "No active administrator is available to process the booking",
          );
        }

        const booking = await bookingRepo.createBooking(
          {
            facilityId: data.facilityId,
            userId,
            startAt: data.startAt,
            endAt: data.endAt,
            purpose: data.purpose,
            status: "PENDING",
          },
          tx,
        );

        await bookingRepo.createNotification(
          {
            userId: admin.id,
            type: "BOOKING_REQUESTED",
            title: "New booking request",
            message: "A new booking request requires your approval.",
            referenceId: booking.id,
            isRead: false,
          },
          tx,
        );

        return booking;
      }

      throw new ApiError(500, "Invalid facility booking type");
    },
    {
      isolationLevel: "Serializable",
    },
  );
};

export const getMyBookings = async (userId) => {
  return await bookingRepo.findBookingsByUserId(userId);
};

export const getBookingList = async ({ status, page, limit }) => {
  const skip = (page - 1) * limit;

  const { items, totalItems } = await bookingRepo.findAllBookings({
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
    throw new ApiError(409, "Only pending bookings can be approved");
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
