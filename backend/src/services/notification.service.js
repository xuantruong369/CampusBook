import ApiError from "../errors/ApiError.js";

import * as notificationRepo from "../repositories/notification.repository.js";

export const getNotifications = async (
  userId,
  { page, limit, isRead, type },
) => {
  const skip = (page - 1) * limit;

  const [notifications, totalItems] = await Promise.all([
    notificationRepo.findNotifications({
      userId,
      isRead,
      type,
      skip,
      take: limit,
    }),

    notificationRepo.countNotifications({
      userId,
      isRead,
      type,
    }),
  ]);

  const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / limit);

  return {
    items: notifications.map((notification) => ({
      id: notification.id,
      type: notification.type,
      title: notification.title,
      message: notification.message,
      referenceId: notification.referenceId,
      isRead: notification.isRead,
      createdAt: notification.createdAt,
    })),

    pagination: {
      page,
      limit,
      totalItems,
      totalPages,
    },
  };
};
