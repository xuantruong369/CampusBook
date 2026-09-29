import { getAvailableSchedules } from "../services/schedule.service.js";

export const getAvailableScheduleController = async (req, res, next) => {
  try {
    const data = await getAvailableSchedules(req.query);
    return res.status(200).json({
      success: true,
      message: "Available facilities retrieved successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
