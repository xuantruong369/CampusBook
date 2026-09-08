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

export const markAsRead = async (notificationId, userId) => {
  const notification = await notificationRepo.findById(notificationId);

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  if (notification.userId !== userId) {
    throw new ApiError(
      403,
      "You do not have permission to access this notification",
    );
  }

  if (notification.isRead) {
    return {
      id: notification.id,
      isRead: true,
    };
  }

  const updatedNotification = await notificationRepo.markAsRead(
    notification.id,
  );

  return {
    id: updatedNotification.id,
    isRead: updatedNotification.isRead,
  };
};
