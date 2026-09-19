import { z } from "zod";

// Datetime ISO dạng mở rộng; thiếu timezone được hiểu là UTC.
// Kiểm tra lịch thực trước Date.parse để chặn 2026-02-30 bị tự đổi sang tháng 3.
const parseISODate = (value) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d+))?)?(Z|[+-]\d{2}:?\d{2})?)?$/.exec(value);
  if (!match) return null;
  const [, year, month, day, hour, minute, second, , zone] = match;
  const y = Number(year);
  const m = Number(month);
  const d = Number(day);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (m < 1 || m > 12 || d < 1 || d > days[m - 1]) return null;
  if (hour !== undefined && (Number(hour) > 23 || Number(minute) > 59 || Number(second ?? 0) > 59)) return null;
  if (zone && zone !== "Z") {
    const offset = zone.slice(1).replace(":", "");
    if (Number(offset.slice(0, 2)) > 23 || Number(offset.slice(2)) > 59) return null;
  }
  const normalized = hour === undefined
    ? `${value}T00:00:00Z`
    : zone ? value : `${value}Z`;
  const date = new Date(normalized);
  return Number.isFinite(date.getTime()) ? date : null;
};

const isoDateTime = z.string()
  .refine((value) => value.includes("T") && parseISODate(value) !== null,
    "Must be a valid ISO 8601 datetime")
  .transform((value) => parseISODate(value));

export const scheduleAvailableQuerySchema = z.object({
  startAt: isoDateTime,
  endAt: isoDateTime,
}).superRefine((data, context) => {
  if (data.startAt instanceof Date && data.endAt instanceof Date && data.startAt.getTime() >= data.endAt.getTime()) {
    context.addIssue({ code: "custom", path: ["startAt"], message: "startAt must be earlier than endAt" });
  }
});
