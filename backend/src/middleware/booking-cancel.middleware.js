import ApiError from "../errors/ApiError.js";
import { cancelBookingParamsSchema } from "../validators/booking-cancel.validator.js";

export const validateCancelBooking = (req, res, next) => {
  const result = cancelBookingParamsSchema.safeParse(req.params);
  if (!result.success) return next(new ApiError(400, "Validation failed"));
  req.validatedBookingCancel = result.data;
  return next();
};

// Chỉ chuẩn hóa lỗi của route cancel, giữ nguyên handler chung của project.
export const cancelBookingErrorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);

  const messages = {
    400: "Validation failed",
    401: "Authentication token is required",
    403: "You do not have permission to cancel this booking",
    404: "Booking not found",
    409: "Booking cannot be cancelled in its current status",
  };
  const status = error instanceof ApiError && messages[error.statusCode]
    ? error.statusCode
    : 500;
  const message = status === 403 && error.message === "User account is inactive"
    ? "User account is inactive"
    : messages[status] ?? "Internal server error";

  return res.status(status).json({ success: false, message });
};
