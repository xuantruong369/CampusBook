import prisma from "../config/database.js";

export const findScheduleFacility = (id, db = prisma) =>
  db.facility.findUnique({ where: { id }, select: { id: true } });

export const findScheduleBookings = (filters, db = prisma) => {
  const where = {};
  if (filters.facilityId !== undefined) where.facilityId = filters.facilityId;
  if (filters.status !== undefined) where.status = filters.status;
  // Giao nhau giữa các khoảng [start, end); hỗ trợ cả bộ lọc một phía.
  if (filters.from !== undefined) where.endAt = { gt: filters.from };
  if (filters.to !== undefined) where.startAt = { lt: filters.to };

  return db.booking.findMany({
    where,
    select: {
      id: true,
      facility: { select: { id: true, code: true, name: true } },
      user: { select: { id: true, fullName: true } },
      startAt: true,
      endAt: true,
      purpose: true,
      status: true,
    },
    orderBy: [{ startAt: "asc" }, { id: "asc" }],
  });
};
