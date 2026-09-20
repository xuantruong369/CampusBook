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

  const contracts = {
    400: ["VALIDATION_ERROR", "Validation failed"],
    401: ["UNAUTHORIZED", "Authentication required"],
    403: ["FORBIDDEN", "You do not have permission to reject bookings"],
    404: ["BOOKING_NOT_FOUND", "Booking not found"],
    409: ["INVALID_BOOKING_STATUS", "Only pending bookings can be rejected"],
  };
  const status = error instanceof ApiError && contracts[error.statusCode]
    ? error.statusCode
    : 500;
  const [code, message] = contracts[status] ?? [
    "INTERNAL_SERVER_ERROR", "Internal server error",
  ];
  const response = { success: false, code, message };
  if (status === 400) response.errors = error.errors ?? {};
  return res.status(status).json(response);
};
