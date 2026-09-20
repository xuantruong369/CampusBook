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

export const validateQuery = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.query);

    if (!result.success) {
      throw new ApiError(400, "Validation failed");
    }

    req.query = result.data;
    next();
  };
};

export const validateParams = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      throw new ApiError(400, "Validation failed");
    }

    req.params = result.data;
    next();
  };
};
