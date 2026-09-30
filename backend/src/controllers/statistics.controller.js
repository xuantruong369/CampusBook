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

export const getRoomUsageStatistics = async (req, res, next) => {
  try {
    const { startAt, endAt } = req.query;

    const data = await statisticsService.getRoomUsageStatistics(startAt, endAt);

    return res.status(200).json({
      success: true,
      message: "Room usage statistics retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getUsageStatisticsController = async (req, res, next) => {
  try {
    const result = await statisticsService.getUsageStatistics(req.query);

    return res.status(200).json({
      success: true,
      message: "Usage statistics retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
