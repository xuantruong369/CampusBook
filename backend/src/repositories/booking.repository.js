import prisma from "../config/database.js";

export const findFacilityById = (facilityId) => {
  return prisma.facility.findUnique({
    where: {
      id: facilityId,
    },
  });
};

export const findOverlappingBooking = ({
  facilityId,
  startAt,
  endAt,
}) => {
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

export const findBookingsByUserId = (userId) => {
  return prisma.booking.findMany({
    where: {
      userId,
    },
    include: {
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          location: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const findAllBookings = () => {
  return prisma.booking.findMany({
    include: {
      user: {
        select: {
          id: true,
          employeeCode: true,
          fullName: true,
          email: true,
        },
      },
      facility: {
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          location: {
            select: {
              name: true,
            },
          },
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
};

export const findBookingById = (bookingId) => {
  return prisma.booking.findUnique({
    where: {
      id: bookingId,
    },
    include: {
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
          type: true,
          capacity: true,
          location: {
            select: {
              name: true,
            },
          },
          floor: {
            select: {
              floorNumber: true,
            },
          },
        },
      },
      approver: {
        select: {
          id: true,
          fullName: true,
          employeeCode: true,
        },
      },
    },
  });
};