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
