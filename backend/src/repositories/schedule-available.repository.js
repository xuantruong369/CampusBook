import prisma from "../config/database.js";

export const findAvailableFacilities = ({ startAt, endAt }, db = prisma) =>
  db.facility.findMany({
    where: {
      bookings: {
        none: {
          status: "CONFIRMED",
          // Hai khoảng [start, end) giao nhau; chạm biên không tính là trùng.
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
      },
    },
    select: { id: true, code: true, name: true, capacity: true, status: true },
    orderBy: [{ code: "asc" }, { id: "asc" }],
  });
