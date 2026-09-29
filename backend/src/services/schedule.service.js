import * as scheduleRepository from "../repositories/schedule.repository.js";

export const getAvailableSchedules = async ({ startAt, endAt }) => {
  const facilities = await scheduleRepository.findAvailableFacilities(
    startAt,
    endAt,
  );

  return {
    startAt,
    endAt,
    facilities,
  };
};
