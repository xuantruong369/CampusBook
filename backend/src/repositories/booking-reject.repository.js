import prisma from "../config/database.js";
import { BookingStatus, NotificationType } from "@prisma/client";

export const findBookingForRejection = (id, db = prisma) =>
  db.booking.findUnique({
    where: { id },
    select: { id: true, userId: true, status: true },
  });

// Điều kiện status được kiểm tra tại database, không chỉ ở service.
export const rejectPendingBooking = (
  id,
  reason,
  db = prisma
) =>
  db.booking.updateMany({
    where: {
      id,
      status: BookingStatus.PENDING,
    },
    data: {
      status: BookingStatus.REJECTED,
      rejectionReason: reason,
      updatedAt: new Date(),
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
