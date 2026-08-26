import ApiError from "../errors/ApiError.js";
import { loginSchema } from "../validators/auth.validator.js";

export const validateLogin = (req, res, next) => {
  const result = loginSchema.safeParse(req.body);

  if (!result.success) {
    throw new ApiError("Validation failed", 400);
  }

  req.body = result.data;

  next();
};
