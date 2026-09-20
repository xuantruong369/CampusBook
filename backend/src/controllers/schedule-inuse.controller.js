import { getInUseFacilities } from "../services/schedule-inuse.service.js";

export const getInUseFacilitiesController = async (req, res, next) => {
  try {
    const data = await getInUseFacilities();
    return res.status(200).json({
      success: true,
      message: "In-use facilities retrieved successfully",
      data,
    });
  } catch (error) {
    return next(error);
  }
};
