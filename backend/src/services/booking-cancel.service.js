import prisma from "../config/database.js";
import { BookingStatus, Prisma } from "@prisma/client";
import ApiError from "../errors/ApiError.js";
import {
  findBookingForCancellation,
  cancelCancellableBooking,
  createCancellationNotification,
} from "../repositories/booking-cancel.repository.js";

export const cancelBooking = async (id, currentUserId) =>
  prisma.$transaction(async (tx) => {
    const booking = await findBookingForCancellation(id, tx);
    if (!booking) throw new ApiError(404, "Booking not found");
    if (booking.userId !== currentUserId) {
      throw new ApiError(403, "You do not have permission to cancel this booking");
    }
    if (![BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(booking.status)) {
      throw new ApiError(409, "Booking cannot be cancelled in its current status");
    }

    const cancelledAt = new Date();
    const result = await cancelCancellableBooking(id, currentUserId, cancelledAt, tx);
    if (result.count !== 1) {
      // Phân loại lại nếu ownership/trạng thái đổi hoặc booking bị xóa đồng thời.
      const latest = await findBookingForCancellation(id, tx);
      if (!latest) throw new ApiError(404, "Booking not found");
      if (latest.userId !== currentUserId) {
        throw new ApiError(403, "You do not have permission to cancel this booking");
      }
      throw new ApiError(409, "Booking cannot be cancelled in its current status");
    }

    await createCancellationNotification(booking, tx);
    return { id: booking.id, status: BookingStatus.CANCELLED, cancelledAt };
  }, {
    isolationLevel: Prisma.TransactionIsolationLevel.ReadCommitted,
  });
