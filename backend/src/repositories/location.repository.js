import prisma from "../config/database.js";

export const findLocations = (db = prisma) =>
  db.location.findMany({
    orderBy: [{ status: "asc" }, { name: "asc" }],
    select: {
      id: true,
      code: true,
      name: true,
      type: true,
      status: true,
      description: true,
    },
  });

export const findLocationById = (id, db = prisma) =>
  db.location.findUnique({
    where: { id },
    select: { id: true },
  });

export const findFloorsByLocationId = (locationId, db = prisma) =>
  db.floor.findMany({
    where: { locationId },
    orderBy: { floorNumber: "asc" },
    select: {
      id: true,
      floorNumber: true,
    },
  });
