import ApiError from "../errors/ApiError.js";
import { rejectBookingSchema } from "../validators/booking-reject.validator.js";

export const validateRejectBooking = (req, res, next) => {
  const result = rejectBookingSchema.safeParse({
    params: req.params,
    body: req.body,
  });

  if (!result.success) {
    const error = new ApiError(400, "Validation failed");
    error.code = "VALIDATION_ERROR";
    error.errors = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join(".") || "request";
      (error.errors[key] ??= []).push(issue.message);
    }
    return next(error);
  }

  req.validatedBookingReject = result.data;
  return next();
};

// Gắn cuối chính route reject, trước errorHandler chung của ứng dụng.
export const rejectBookingErrorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  if (error instanceof ApiError) {
    const response = {
      success: false,
      message: error.message,
    };

    if (error.code) {
      response.code = error.code;
    }

    if (error.errors) {
      response.errors = error.errors;
    }

    return res.status(error.statusCode).json(response);
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};