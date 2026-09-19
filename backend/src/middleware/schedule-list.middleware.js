import ApiError from "../errors/ApiError.js";
import { scheduleListQuerySchema } from "../validators/schedule-list.validator.js";

export const validateScheduleList = (req, res, next) => {
  const result = scheduleListQuerySchema.safeParse(req.query);
  if (!result.success) return next(new ApiError(400, "Validation failed"));
  // Không gán req.query vì Express 5 dùng getter cho thuộc tính này.
  req.validatedScheduleQuery = result.data;
  return next();
};

export const scheduleListErrorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const messages = {
    400: "Validation failed",
    401: "Invalid or expired access token",
    403: "You do not have permission to access this resource",
    404: "Facility not found",
  };
  const status = error instanceof ApiError && messages[error.statusCode]
    ? error.statusCode
    : 500;
  const message = status === 403 && error.message === "User account is inactive"
    ? "User account is inactive"
    : messages[status] ?? "Internal Server Error";
  return res.status(status).json({ success: false, message });
};
