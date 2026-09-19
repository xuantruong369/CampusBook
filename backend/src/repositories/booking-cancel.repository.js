import prisma from "../config/database.js";
import { BookingStatus, NotificationType } from "@prisma/client";

export const findBookingForCancellation = (id, db = prisma) =>
  db.booking.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true },
  });

export const cancelCancellableBooking = (id, userId, cancelledAt, db = prisma) =>
  db.booking.updateMany({
    where: {
      id,
      userId,
      status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
    },
    data: {
      status: BookingStatus.CANCELLED,
      cancelledAt,
      updatedAt: cancelledAt,
    },
  });

// Đặc tả chưa nêu người nhận: chọn người tạo booking, ghi rõ trong README.
export const createCancellationNotification = (booking, db = prisma) =>
  db.notification.create({
    data: {
      userId: booking.userId,
      type: NotificationType.BOOKING_CANCELLED,
      title: "Yêu cầu đặt phòng đã được hủy",
      message: "Yêu cầu đặt phòng của bạn đã được hủy thành công.",
      referenceId: booking.id,
      isRead: false,
    },
    select: { id: true },
  });
