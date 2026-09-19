import { getSchedule } from "../services/schedule-list.service.js";

export const getScheduleController = async (req, res, next) => {
  try {
    const data = await getSchedule(req.validatedScheduleQuery);
    return res.status(200).json({
      success: true,
      message: "Schedule retrieved successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
