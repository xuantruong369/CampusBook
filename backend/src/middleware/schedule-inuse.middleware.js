import ApiError from "../errors/ApiError.js";

export const scheduleInUseErrorHandler = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  const messages = {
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
