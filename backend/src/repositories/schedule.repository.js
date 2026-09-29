import prisma from "../config/database.js";

export const findAvailableFacilities = async (startAt, endAt, db = prisma) => {
  return db.facility.findMany({
    where: {
      status: "ACTIVE",
      bookings: {
        none: {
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
      },
    },
    orderBy: {
      name: "asc",
    },
  });
};

export const findInUseBookings = async (startAt, endAt) => {
  return prisma.booking.findMany({
    where: {
      status: "CONFIRMED",
      startAt: {
        lt: endAt,
      },
      endAt: {
        gt: startAt,
      },
    },
    select: {
      id: true,
      startAt: true,
      endAt: true,
      purpose: true,
      status: true,
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
        },
      },
      user: {
        select: {
          id: true,
          fullName: true,
        },
      },
    },
    orderBy: {
      startAt: "asc",
    },
  });
};
