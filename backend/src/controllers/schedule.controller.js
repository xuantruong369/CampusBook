import * as scheduleService from "../services/schedule.service.js";

export const getSchedule = async (req, res, next) => {
  try {
    const data = await scheduleService.getSchedule(req.query);

    return res.status(200).json({
      success: true,
      message: "Schedule retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
