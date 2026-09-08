import prisma from "../config/database.js";

export const findNotifications = async ({
  userId,
  isRead,
  type,
  skip,
  take,
}) => {
  const where = {
    userId,
    isRead,
  };

  if (type !== undefined) {
    where.type = type;
  }

  return prisma.notification.findMany({
    where,
    orderBy: {
      createdAt: "desc",
    },
    skip,
    take,
    select: {
      id: true,
      type: true,
      title: true,
      message: true,
      referenceId: true,
      isRead: true,
      createdAt: true,
    },
  });
};

export const countNotifications = async ({ userId, isRead, type }) => {
  const where = {
    userId,
    isRead,
  };

  if (type !== undefined) {
    where.type = type;
  }

  return prisma.notification.count({
    where,
  });
};

export const findById = async (id) => {
  return prisma.notification.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      userId: true,
      isRead: true,
    },
  });
};

export const markAsRead = async (id, db = prisma) => {
  return db.notification.update({
    where: {
      id,
    },
    data: {
      isRead: true,
    },
    select: {
      id: true,
      isRead: true,
    },
  });
};
