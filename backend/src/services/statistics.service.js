import ApiError from "../errors/ApiError.js";
import * as statisticsRepo from "../repositories/statistics.repository.js";

const TIMEZONE = "Asia/Ho_Chi_Minh";

const BOOKING_STATUSES = ["PENDING", "CONFIRMED", "REJECTED", "CANCELLED"];

const getCurrentDateInVietNam = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const parseDate = (dateString) => {
  const [year, month, day] = dateString.split("-").map(Number);

  return new Date(Date.UTC(year, month - 1, day));
};

const formatDate = (date) => {
  return date.toISOString().slice(0, 10);
};

const addDays = (date, amount) => {
  const result = new Date(date);

  result.setUTCDate(result.getUTCDate() + amount);

  return result;
};

const getDateRange = ({ from, to }) => {
  const currentDate = getCurrentDateInVietNam();

  let actualFrom;
  let actualTo;

  if (!from && !to) {
    actualTo = currentDate;
    actualFrom = formatDate(addDays(parseDate(currentDate), -29));
  } else if (from && !to) {
    actualFrom = from;
    actualTo = currentDate;
  } else if (!from && to) {
    actualTo = to;
    actualFrom = formatDate(addDays(parseDate(to), -29));
  } else {
    actualFrom = from;
    actualTo = to;
  }

  return {
    from: actualFrom,
    to: actualTo,
  };
};

const getVietnamDate = (date) => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
};

const buildDateRange = (from, to) => {
  const dates = [];

  let current = parseDate(from);
  const end = parseDate(to);

  while (current <= end) {
    dates.push(formatDate(current));
    current = addDays(current, 1);
  }

  return dates;
};

export const getBookingStatistics = async ({
  from,
  to,
  facilityId,
  status,
}) => {
  const period = getDateRange({
    from,
    to,
  });

  if (facilityId) {
    const facility = await statisticsRepo.findFacilityById(facilityId);

    if (!facility) {
      throw new ApiError(404, "Facility not found");
    }
  }

  const startBoundary = new Date(`${period.from}T00:00:00+07:00`);

  const endBoundary = new Date(
    `${formatDate(addDays(parseDate(period.to), 1))}T00:00:00+07:00`,
  );

  const bookings = await statisticsRepo.findBookingsForStatistics({
    from: startBoundary,
    to: endBoundary,
    facilityId,
    status,
  });

  const byStatus = {
    PENDING: 0,
    CONFIRMED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  };

  for (const booking of bookings) {
    if (BOOKING_STATUSES.includes(booking.status)) {
      byStatus[booking.status] += 1;
    }
  }

  const dates = buildDateRange(period.from, period.to);

  const dateCounts = Object.fromEntries(dates.map((date) => [date, 0]));

  for (const booking of bookings) {
    const date = getVietnamDate(booking.startAt);

    if (dateCounts[date] !== undefined) {
      dateCounts[date] += 1;
    }
  }

  const byDate = dates.map((date) => ({
    date,
    count: dateCounts[date],
  }));

  return {
    period: {
      from: period.from,
      to: period.to,
      timezone: TIMEZONE,
    },

    filters: {
      facilityId: facilityId ?? null,
      status: status ?? null,
    },

    totalBookings: bookings.length,

    byStatus,

    byDate,
  };
};
