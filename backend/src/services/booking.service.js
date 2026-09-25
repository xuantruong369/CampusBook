import prisma from "../config/database.js";
import { BookingStatus, Prisma } from "@prisma/client";
import ApiError from "../errors/ApiError.js";

import {
  findBookingForRejection,
  rejectPendingBooking,
  createRejectionNotification,
  findBookingForCancellation,
  cancelCancellableBooking,
  createCancellationNotification,
} from "../repositories/booking.repository.js";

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
