import ApiError from "../errors/ApiError.js";

import { cancelBookingParamsSchema } from "../validators/booking-cancel.validator.js";

export const validateCancelBooking = (req, res, next) => {
  const result = cancelBookingParamsSchema.safeParse(req.params);

  if (!result.success) {
    return next(new ApiError(400, "Validation failed"));
  }

  req.validatedBookingCancel = result.data;

  return next();
};

export const cancelBookingErrorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    return res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};