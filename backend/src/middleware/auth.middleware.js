import ApiError from "../errors/ApiError.js";

export const validate = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      throw new ApiError(400, "Validation failed");
    }

    req.body = result.data;

    next();
  };
};
