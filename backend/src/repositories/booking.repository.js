import { BookingStatus } from "@prisma/client";
import prisma from "../config/database.js";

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
