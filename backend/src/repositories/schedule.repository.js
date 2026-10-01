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

export const findFacilityById = (facilityId, db = prisma) => {
  return db.facility.findUnique({
    where: {
      id: facilityId,
    },
    select: {
      id: true,
    },
  });
};

export const findSchedule = async (
  { rangeStart, rangeEnd, facilityId, status },
  db = prisma,
) => {
  const where = {
    startAt: {
      lt: rangeEnd,
    },
    endAt: {
      gt: rangeStart,
    },
  };

  if (facilityId) {
    where.facilityId = facilityId;
  }

  if (status) {
    where.status = status;
  }

  return db.booking.findMany({
    where,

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

    orderBy: [
      {
        startAt: "asc",
      },
      {
        facilityId: "asc",
      },
    ],
  });
};
