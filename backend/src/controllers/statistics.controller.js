import * as statisticsService from "../services/statistics.service.js";

export const getBookingStatistics = async (req, res, next) => {
  try {
    const result = await statisticsService.getBookingStatistics(req.query);

    return res.status(200).json({
      success: true,
      message: "Booking statistics retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
