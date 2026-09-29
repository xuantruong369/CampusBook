import { z } from "zod";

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
