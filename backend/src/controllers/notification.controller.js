import * as notificationService from "../services/notification.service.js";

export const getNotificationsController = async (req, res, next) => {
  try {
    const userId = req.user.sub;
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
