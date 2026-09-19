import ApiError from "../errors/ApiError.js";
import { scheduleAvailableQuerySchema } from "../validators/schedule-available.validator.js";

export const validateScheduleAvailable = (req, res, next) => {
  const result = scheduleAvailableQuerySchema.safeParse(req.query);
  if (!result.success) return next(new ApiError(400, "Validation failed"));
  // Không gán req.query vì Express 5 dùng getter cho thuộc tính này.
  req.validatedAvailableQuery = result.data;
  return next();
};

export const scheduleAvailableErrorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const messages = {
    400: "Validation failed",
    401: "Invalid or expired access token",
    403: "You do not have permission to access this resource",
  };
  const status = error instanceof ApiError && messages[error.statusCode]
    ? error.statusCode
    : 500;
  const message = status === 403 && error.message === "User account is inactive"
    ? "User account is inactive"
    : messages[status] ?? "Internal Server Error";
  return res.status(status).json({ success: false, message });
};
