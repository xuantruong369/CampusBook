import * as statisticsRepository from "../repositories/statistics.repository.js";

export const getBookingStatistics = async () => {
  return statisticsRepository.getBookingStatistics();
};

export const getRoomUsageStatistics = async (startAt, endAt) => {
  return statisticsRepository.getRoomUsageStatistics(startAt, endAt);
};

const getDayPeriod = (date) => {
  return date.toISOString().slice(0, 10);
};

const getMonthPeriod = (date) => {
  return date.toISOString().slice(0, 7);
};

const getISOWeekPeriod = (date) => {
  const utcDate = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );

  const dayOfWeek = utcDate.getUTCDay() || 7;

  utcDate.setUTCDate(utcDate.getUTCDate() + 4 - dayOfWeek);

  const isoYear = utcDate.getUTCFullYear();

  const yearStart = new Date(Date.UTC(isoYear, 0, 1));

  const weekNumber = Math.ceil(((utcDate - yearStart) / 86400000 + 1) / 7);

  return `${isoYear}-W${String(weekNumber).padStart(2, "0")}`;
};

const getPeriod = (date, groupBy) => {
  switch (groupBy) {
    case "day":
      return getDayPeriod(date);

    case "week":
      return getISOWeekPeriod(date);

    case "month":
      return getMonthPeriod(date);

    default:
      return null;
  }
};

export const getUsageStatistics = async ({ startAt, endAt, groupBy }) => {
  const bookings =
    await statisticsRepository.findConfirmedBookingsForUsageStatistics(
      startAt,
      endAt,
    );

  const statistics = new Map();

  for (const booking of bookings) {
    const period = getPeriod(booking.startAt, groupBy);

    statistics.set(period, (statistics.get(period) ?? 0) + 1);
  }

  const items = Array.from(statistics.entries())
    .sort(([periodA], [periodB]) => periodA.localeCompare(periodB))
    .map(([period, usageCount]) => ({
      period,
      usageCount,
    }));

  return {
    groupBy,
    startAt: startAt.toISOString(),
    endAt: endAt.toISOString(),
    items,
  };
};
