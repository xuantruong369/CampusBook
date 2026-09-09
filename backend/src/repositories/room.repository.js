import prisma from "../config/database.js";

export const findRooms = async ({
  skip,
  take,
  keyword,
  status,
}) => {
  const where = {};

  if (keyword) {
    where.name = {
      contains: keyword,
      mode: "insensitive",
    };
  }

  if (status) {
    where.status = status;
  }

  const [rooms, total] = await Promise.all([
    prisma.facility.findMany({
      where,
      skip,
      take,
      select: {
        id: true,
        name: true,
        status: true,
      },
      orderBy: {
        name: "asc",
      },
    }),

    prisma.facility.count({
      where,
    }),
  ]);

  return {
    rooms,
    total,
  };
};

export const findRoomById = async (id) => {
  return await prisma.facility.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      name: true,
      status: true,
    },
  });
};