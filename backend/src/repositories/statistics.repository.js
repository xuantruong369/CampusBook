import { BookingStatus } from "@prisma/client";
import prisma from "../config/database.js";

export const getBookingStatistics = async (db = prisma) => {
  const result = await db.booking.groupBy({
    by: ["status"],
    _count: {
      _all: true,
    },
  });

  const statistics = {
    total: 0,
    pending: 0,
    confirmed: 0,
    rejected: 0,
    cancelled: 0,
  };

  for (const item of result) {
    const count = item._count._all;

    statistics.total += count;

    switch (item.status) {
      case BookingStatus.PENDING:
        statistics.pending = count;
        break;

      case BookingStatus.CONFIRMED:
        statistics.confirmed = count;
        break;

      case BookingStatus.REJECTED:
        statistics.rejected = count;
        break;

      case BookingStatus.CANCELLED:
        statistics.cancelled = count;
        break;
    }
  }

  return statistics;
};

export const getRoomUsageStatistics = async (startAt, endAt, db = prisma) => {
  const facilities = await db.facility.findMany({
    select: {
      id: true,
      code: true,
      name: true,
      _count: {
        select: {
          bookings: {
            where: {
              status: BookingStatus.CONFIRMED,
              startAt: {
                lt: endAt,
              },
              endAt: {
                gt: startAt,
              },
            },
          },
        },
      },
    },
    orderBy: {
      code: "asc",
    },
  });

  return facilities.map((facility) => ({
    facilityId: facility.id,
    code: facility.code,
    name: facility.name,
    bookingCount: facility._count.bookings,
  }));
};

export const findConfirmedBookingsForUsageStatistics = (
  startAt,
  endAt,
  db = prisma,
) => {
  return db.booking.findMany({
    where: {
      status: BookingStatus.CONFIRMED,
      startAt: {
        gte: startAt,
        lt: endAt,
      },
    },
    select: {
      startAt: true,
    },
    orderBy: {
      startAt: "asc",
    },
  });
};
