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
export const findRoomDetailById = async (id) => {
  return prisma.facility.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      code: true,
      name: true,
      type: true,
      capacity: true,
      bookingType: true,
      status: true,
      description: true,

      location: {
        select: {
          id: true,
          code: true,
          name: true,
          type: true,
          status: true,
          description: true,
        },
      },

      floor: {
        select: {
          id: true,
          floorNumber: true,
        },
      },

      equipmentItems: {
        select: {
          quantity: true,

          equipment: {
            select: {
              id: true,
              name: true,
              description: true,
            },
          },
        },
      },
    },
  });
};
export const findLocationById = async (id) => {
  return prisma.location.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });
};

export const findFloorById = async (id) => {
  return prisma.floor.findUnique({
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
  return prisma.facility.create({
    data: {
      locationId: data.locationId,
      floorId: data.floorId ?? null,
      code: data.code.trim(),
      name: data.name.trim(),
      type: data.type,
      capacity: data.capacity ?? null,
      bookingType: data.bookingType ?? "AUTO",
      description: data.description ?? null,
    },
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