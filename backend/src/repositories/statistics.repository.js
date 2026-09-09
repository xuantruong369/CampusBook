import prisma from "../config/database.js";

export const findFacilityById = (facilityId) => {
  return prisma.facility.findUnique({
    where: {
      id: facilityId,
    },
    select: {
      id: true,
    },
  });
};

export const findBookingsForStatistics = ({ from, to, facilityId, status }) => {
  const where = {
    startAt: {
      gte: from,
      lt: to,
    },
  };

  if (facilityId) {
    where.facilityId = facilityId;
  }

  if (status) {
    where.status = status;
  }

  return prisma.booking.findMany({
    where,
    select: {
      id: true,
      startAt: true,
      status: true,
    },
    orderBy: {
      startAt: "asc",
    },
  });
};
