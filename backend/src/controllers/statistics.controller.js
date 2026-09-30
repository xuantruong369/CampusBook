import * as statisticsService from "../services/statistics.service.js";

export const getBookingStatistics = async (req, res, next) => {
  try {
    const data = await statisticsService.getBookingStatistics();

    return res.status(200).json({
      success: true,
      message: "Booking statistics retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
