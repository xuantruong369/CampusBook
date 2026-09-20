import prisma from "../config/database.js";
import { BookingStatus, Prisma } from "@prisma/client";
import ApiError from "../errors/ApiError.js";

import {
  findBookingForRejection,
  rejectPendingBooking,
  createRejectionNotification,
} from "../repositories/booking-reject.repository.js";

export const rejectBooking = async (id, reason) => {
  const booking = await findBookingForRejection(id);

  if (!booking) {
    throw new ApiError(404, "Booking not found");
  }

  if (booking.status !== BookingStatus.PENDING) {
    throw new ApiError(
      409,
      "Only pending bookings can be rejected"
    );
  }

  return prisma.$transaction(
    async (tx) => {
      const result = await rejectPendingBooking(
        id,
        reason,
        tx
      );

      if (result.count !== 1) {
        // Request khác đã thay đổi trạng thái hoặc xóa booking đồng thời.
        throw new ApiError(
          409,
          "Only pending bookings can be rejected"
        );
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
    }
  );
};