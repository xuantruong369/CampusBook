import * as statisticsRepository from "../repositories/statistics.repository.js";

export const getBookingStatistics = async () => {
  return statisticsRepository.getBookingStatistics();
};

export const getRoomUsageStatistics = async (startAt, endAt) => {
  return statisticsRepository.getRoomUsageStatistics(startAt, endAt);
};
