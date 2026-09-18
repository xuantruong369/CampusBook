import prisma from "../config/database.js";

export const findRooms = async (
  { keyword, status, skip, take },
  db = prisma,
) => {
  const where = {};

  if (keyword) {
    where.OR = [
      {
        name: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        code: {
          contains: keyword,
          mode: "insensitive",
        },
      },
    ];
  }

  if (status) {
    where.status = status;
  }

  return db.facility.findMany({
    where,
    skip,
    take,
    orderBy: {
      name: "asc",
    },
    select: {
      id: true,
      name: true,
      status: true,
    },
  });
};

export const countRooms = async (
  { keyword, status },
  db = prisma,
) => {
  const where = {};

  if (keyword) {
    where.OR = [
      {
        name: {
          contains: keyword,
          mode: "insensitive",
        },
      },
      {
        code: {
          contains: keyword,
          mode: "insensitive",
        },
      },
    ];
  }

  if (status) {
    where.status = status;
  }

  return db.facility.count({
    where,
  });
};