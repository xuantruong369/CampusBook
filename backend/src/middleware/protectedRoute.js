import { verifyAccessToken } from "../utils/verifyAccessToken.js";
import { findUserById } from "../repositories/auth.repository.js";
import ApiError from "../errors/ApiError.js";
import { UserStatus } from "@prisma/client";

export const protectedRoute = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return next(new ApiError(401, "Authentication token is required"));
    }

    const token = authHeader.slice(7);

    if (!token) {
      return next(new ApiError(401, "Authentication token is required"));
    }

    let decodedUser;

    try {
      decodedUser = verifyAccessToken(token);
    } catch (error) {
      return next(new ApiError(401, "Invalid or expired access token"));
    }

    const user = await findUserById(decodedUser.sub);

    if (!user) {
      return next(new ApiError(401, "Authenticated user no longer exists"));
    }

    if (user.status === UserStatus.INACTIVE) {
      return next(new ApiError(403, "User account is inactive"));
    }

    req.user = user;

    return next();
  } catch (error) {
    return next(error);
  }
};
