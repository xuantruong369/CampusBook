import prisma from "../config/database.js";
import { BookingStatus, NotificationType } from "@prisma/client";

export const findBookingForRejection = (id, db = prisma) =>
  db.booking.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true },
  });

export const rejectPendingBooking = (id, reason, db = prisma) =>
  db.booking.updateMany({
    where: {
      id,
      status: BookingStatus.PENDING,
    },
    data: {
      status: BookingStatus.REJECTED,
      rejectionReason: reason,
    },
  });

export const createRejectionNotification = (booking, reason, db = prisma) =>
  db.notification.create({
    data: {
      userId: booking.userId,
      type: NotificationType.BOOKING_REJECTED,
      title: "Yêu cầu đặt phòng bị từ chối",
      message: `Yêu cầu đặt phòng của bạn đã bị từ chối. Lý do: ${reason}`,
      referenceId: booking.id,
      isRead: false,
    },
    select: { id: true },
  });

export const findBookingForCancellation = (id, db = prisma) =>
  db.booking.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true, startAt: true },
  });

export const cancelCancellableBooking = (id, cancelledAt, db = prisma) =>
  db.booking.updateMany({
    where: {
      id,
      status: { in: [BookingStatus.PENDING, BookingStatus.CONFIRMED] },
    },
    data: {
      status: BookingStatus.CANCELLED,
      cancelledAt,
    },
  });

// Gửi thông báo hủy tới người tạo booking.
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
