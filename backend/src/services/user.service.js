import ApiError from "../errors/ApiError.js";
import { findCurrentUserById } from "../repositories/user.repository.js";

export const getCurrentUser = async (userId) => {
  const user = await findCurrentUserById(userId);

  return user;
};
