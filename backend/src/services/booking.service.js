import prisma from "../config/database.js";
import {
  BookingStatus,
  Prisma,
  FacilityStatus,
  NotificationType,
  FacilityBookingType,
} from "@prisma/client";
import ApiError from "../errors/ApiError.js";

import {
  findBookingForRejection,
  rejectPendingBooking,
  createRejectionNotification,
  findBookingForCancellation,
  cancelCancellableBooking,
  createCancellationNotification,
} from "../repositories/booking.repository.js";

import * as bookingRepo from "../repositories/booking.repository.js";
import { assignAdminId } from "../utils/assignAdminId.js";

export const rejectBooking = async (id, reason) => {
  const booking = await findBookingForRejection(id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new ApiError(409, "Only pending bookings can be rejected");
  }

  return prisma.$transaction(
    async (tx) => {
      const result = await rejectPendingBooking(id, reason, tx);

      if (result.count !== 1) {
        throw new ApiError(409, "Only pending bookings can be rejected");
      }

      await createRejectionNotification(booking, reason, tx);

      return {
        id: booking.id,
        status: BookingStatus.REJECTED,
        rejectionReason: reason,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
    },
  );
};

export const cancelBooking = async (id, userId) => {
  const booking = await findBookingForCancellation(id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.userId !== userId) {
    throw new ApiError(
      403,
      "You do not have permission to cancel this booking",
    );
  }

  if (
    ![BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(booking.status)
  ) {
    throw new ApiError(
      409,
      "Booking cannot be cancelled in its current status",
    );
  }

  const cancelledAt = new Date();

  if (cancelledAt >= booking.startAt) {
    throw new ApiError(
      409,
      "Booking can no longer be cancelled because its start time has been reached",
    );
  }

  return prisma.$transaction(
    async (tx) => {
      const result = await cancelCancellableBooking(id, cancelledAt, tx);

      if (result.count !== 1) {
        // Request khác đã thay đổi trạng thái hoặc xóa booking đồng thời.
        throw new ApiError(
          409,
          "Booking cannot be cancelled in its current status",
        );
      }

      await createCancellationNotification(booking, tx);

      return {
        id: booking.id,
        status: BookingStatus.CANCELLED,
        cancelledAt,
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
    },
  );
};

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
