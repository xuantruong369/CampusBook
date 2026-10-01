import { z } from "zod";
import { BookingStatus } from "@prisma/client";

const dateTimeSchema = z.coerce.date({
  error: "Invalid datetime",
});

export const availablesScheduleSchema = z
  .object({
    startAt: dateTimeSchema.optional(),
    endAt: dateTimeSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startAt && data.endAt) {
      if (data.startAt >= data.endAt) {
        ctx.addIssue({
          code: "custom",
          path: ["endAt"],
          message: "endAt must be greater than startAt",
        });
        return;
      }

      const durationMs = data.endAt.getTime() - data.startAt.getTime();
      const maxDurationMs = 24 * 60 * 60 * 1000;

      if (durationMs > maxDurationMs) {
        ctx.addIssue({
          code: "custom",
          path: ["endAt"],
          message: "The requested time range must not exceed 24 hours",
        });
      }
    }
  })
  .transform((data) => {
    const now = new Date();
    const defaultDurationMs = 2 * 60 * 60 * 1000;

    if (!data.startAt && !data.endAt) {
      return {
        startAt: now,
        endAt: new Date(now.getTime() + defaultDurationMs),
      };
    }

    if (data.startAt && !data.endAt) {
      return {
        startAt: data.startAt,
        endAt: new Date(data.startAt.getTime() + defaultDurationMs),
      };
    }

    if (!data.startAt && data.endAt) {
      return {
        startAt: new Date(data.endAt.getTime() - defaultDurationMs),
        endAt: data.endAt,
      };
    }

    return data;
  });

export const inUseScheduleQuerySchema = z
  .object({
    startAt: dateTimeSchema.optional(),
    endAt: dateTimeSchema.optional(),
  })
  .superRefine((data, ctx) => {
    if (data.startAt && data.endAt) {
      if (data.startAt >= data.endAt) {
        ctx.addIssue({
          code: "custom",
          path: ["endAt"],
          message: "endAt must be greater than startAt",
        });
        return;
      }

      const durationMs = data.endAt.getTime() - data.startAt.getTime();
      const maxDurationMs = 24 * 60 * 60 * 1000;

      if (durationMs > maxDurationMs) {
        ctx.addIssue({
          code: "custom",
          path: ["endAt"],
          message: "The requested time range must not exceed 24 hours",
        });
      }
    }
  })
  .transform((data) => {
    const now = new Date();
    const defaultDurationMs = 2 * 60 * 60 * 1000;

    if (!data.startAt && !data.endAt) {
      return {
        startAt: now,
        endAt: new Date(now.getTime() + defaultDurationMs),
      };
    }

    if (data.startAt && !data.endAt) {
      return {
        startAt: data.startAt,
        endAt: new Date(data.startAt.getTime() + defaultDurationMs),
      };
    }

    if (!data.startAt && data.endAt) {
      return {
        startAt: new Date(data.endAt.getTime() - defaultDurationMs),
        endAt: data.endAt,
      };
    }

    return data;
  });

const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export const scheduleQuerySchema = z
  .object({
    from: dateTimeSchema.optional(),
    to: dateTimeSchema.optional(),
    facilityId: z.uuid().optional(),
    status: z.enum(BookingStatus).optional(),
  })
  .transform((query) => {
    const now = new Date();

    let { from, to } = query;

    if (!from && !to) {
      from = new Date(now.getTime() - THIRTY_DAYS_MS);
      to = now;
    } else if (from && !to) {
      to = now;
    } else if (!from && to) {
      from = new Date(to.getTime() - THIRTY_DAYS_MS);
    }

    return {
      ...query,
      from,
      to,
    };
  })
  .refine((query) => query.from < query.to, {
    path: ["from"],
    error: "from must be earlier than to",
  });
