import {
  getAvailableSchedules,
  getInUseFacilities,
} from "../services/schedule.service.js";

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

export const getInUseFacilitiesController = async (req, res, next) => {
  try {
    const data = await getInUseFacilities(req.query);

    return res.status(200).json({
      success: true,
      message: "In-use facilities retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
