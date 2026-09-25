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

export const countRooms = async ({ keyword, status }, db = prisma) => {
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

export const findRoomById = async (id, db = prisma) => {
  return db.facility.findUnique({
    where: {
      id,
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

export const findRoomByCode = async (code, excludeId, db = prisma) => {
  return db.facility.findFirst({
    where: {
      code,
      NOT: {
        id: excludeId,
      },
    },
    select: {
      id: true,
    },
  });
};

export const findFacilityById = (id, db = prisma) => {
  return db.facility.findUnique({
    where: { id },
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

export const findLocationById = (id, db = prisma) => {
  return db.location.findUnique({
    where: { id },
    select: {
      id: true,
    },
  });
};

export const findFloorById = (id, db = prisma) => {
  return db.floor.findUnique({
    where: { id },
    select: {
      id: true,
      locationId: true,
    },
  });
};

export const findFacilityByCode = (code, excludeId, db = prisma) => {
  return db.facility.findFirst({
    where: {
      code,
      NOT: {
        id: excludeId,
      },
    },
    select: {
      id: true,
    },
  });
};

export const updateFacility = (id, data, db = prisma) => {
  return db.facility.update({
    where: { id },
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

export const findFutureBookingsForCancellation = (
  facilityId,
  now,
  db = prisma,
) => {
  return db.booking.findMany({
    where: {
      facilityId,
      startAt: {
        gt: now,
      },
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
    },
    select: {
      id: true,
      userId: true,
      startAt: true,
      endAt: true,
    },
  });
};

export const cancelBooking = (id, now, db = prisma) => {
  return db.booking.updateMany({
    where: {
      id,
      startAt: {
        gt: now,
      },
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
    },
    data: {
      status: "CANCELLED",
      cancelledAt: now,
    },
  });
};

export const createNotifications = (notifications, db = prisma) => {
  return db.notification.createMany({
    data: notifications,
  });
};

export const findFacilityForDelete = async (id, db = prisma) => {
  return db.facility.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      status: true,
    },
  });
};

export const deactivateFacility = async (id, db = prisma) => {
  return db.facility.updateMany({
    where: {
      id,
      status: "ACTIVE",
    },
    data: {
      status: "INACTIVE",
    },
  });
};

export const cancelBookings = async (bookingIds, db = prisma) => {
  if (bookingIds.length === 0) {
    return {
      count: 0,
    };
  }

  return db.booking.updateMany({
    where: {
      id: {
        in: bookingIds,
      },
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
    },
    data: {
      status: "CANCELLED",
      cancelledAt: new Date(),
    },
  });
};

export const createBookingCancelledNotifications = async (
  notifications,
  db = prisma,
) => {
  if (notifications.length === 0) {
    return [];
  }

  return db.notification.createMany({
    data: notifications,
  });
};
