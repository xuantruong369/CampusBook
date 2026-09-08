import * as notificationService from "../services/notification.service.js";

export const getNotificationsController = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await notificationService.getNotifications(
      userId,
      req.query,
    );

    return res.status(200).json({
      success: true,
      message: "Notifications retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const result = await notificationService.markAsRead(req.params.id, userId);

    return res.status(200).json({
      success: true,
      message: "Notification marked as read",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
