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