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
