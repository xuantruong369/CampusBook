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

export const findFacilityById = (facilityId, db = prisma) => {
  return db.facility.findUnique({
    where: { id: facilityId },
  });
};

export const findOverlappingBooking = ({ facilityId, startAt, endAt }) => {
  return prisma.booking.findFirst({
    where: {
      facilityId,

      status: {
        in: ["PENDING", "CONFIRMED"],
      },

      startAt: {
        lt: endAt,
      },

      endAt: {
        gt: startAt,
      },
    },
  });
};

export const createBooking = (data, db = prisma) => {
  return db.booking.create({
    data,
  });
};

export const createNotification = (data, db = prisma) => {
  return db.notification.create({
    data,
  });
};

export const findBookingsByUserId = (userId) => {
  return prisma.booking.findMany({
    where: { userId },
    select: {
      id: true,
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      startAt: true,
      endAt: true,
      purpose: true,
      status: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const findAllBookings = async ({ status, skip, limit }) => {
  const where = status ? { status } : {};

  const [items, totalItems] = await Promise.all([
    prisma.booking.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        status: true,
        purpose: true,
        startAt: true,
        endAt: true,
        createdAt: true,

        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },

        facility: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    }),

    prisma.booking.count({ where }),
  ]);

  return { items, totalItems };
};

export const findBookingDetailById = (bookingId) => {
  return prisma.booking.findUnique({
    where: {
      id: bookingId,
    },

    select: {
      id: true,
      status: true,
      purpose: true,
      startAt: true,
      endAt: true,
      createdAt: true,
      approvedAt: true,
      rejectionReason: true,

      user: {
        select: {
          id: true,
          employeeCode: true,
          fullName: true,
          email: true,
          department: true,
        },
      },

      facility: {
        select: {
          id: true,
          code: true,
          name: true,
          capacity: true,
          type: true,
        },
      },

      approvedBy: true,
    },
  });
};

export const findBookingById = (bookingId) => {
  return prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
  });
};

export const updateBookingApproval = (bookingId, approvedBy, db = prisma) => {
  return db.booking.update({
    where: {
      id: bookingId,
    },
    data: {
      status: BookingStatus.CONFIRMED,
      approvedBy,
      approvedAt: new Date(),
    },
    select: {
      id: true,
      status: true,
      approvedBy: true,
      approvedAt: true,
    },
  });
};

export const findConflictingBooking = (
  facilityId,
  startAt,
  endAt,
  db = prisma,
) => {
  return db.booking.findFirst({
    where: {
      facilityId,
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
      startAt: {
        lt: endAt,
      },
      endAt: {
        gt: startAt,
      },
    },
    select: {
      id: true,
    },
  });
};

export const findActiveAdmin = (db = prisma) => {
  return db.user.findFirst({
    where: {
      role: "ADMIN",
      status: "ACTIVE",
    },
    orderBy: [
      {
        createdAt: "asc",
      },
      {
        id: "asc",
      },
    ],
    select: {
      id: true,
    },
  });
};
