import prisma from "../config/database.js";
import { BookingStatus } from "@prisma/client";

export const findInUseBookings = (currentTime, db = prisma) =>
  db.booking.findMany({
    where: {
      status: BookingStatus.CONFIRMED,
      startAt: { lte: currentTime },
      endAt: { gt: currentTime },
    },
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
