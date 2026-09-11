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
export const findLocationById = async (id) => {
  return await prisma.location.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });
};

export const findFloorById = async (id) => {
  return await prisma.floor.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      locationId: true,
    },
  });
};

export const createFacility = async (data) => {
  return await prisma.facility.create({
    data,
    select: {
      id: true,
      locationId: true,
      floorId: true,
      code: true,
      name: true,
      type: true,
      capacity: true,
      bookingType: true,
      status: true,
      description: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};