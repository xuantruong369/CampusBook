import { getAvailableFacilities } from "../services/schedule-available.service.js";

export const getAvailableScheduleController = async (req, res, next) => {
  try {
    const data = await getAvailableFacilities(req.validatedAvailableQuery);
    return res.status(200).json({
      success: true,
      message: "Available facilities retrieved successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
