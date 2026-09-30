import * as statisticsRepository from "../repositories/statistics.repository.js";

export const getBookingStatistics = async () => {
  return statisticsRepository.getBookingStatistics();
};
