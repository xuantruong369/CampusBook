import ApiError from "../errors/ApiError.js";
import {
  findCurrentUserById,
  updateUserProfile,
  findUserByEmail,
} from "../repositories/user.repository.js";

export const getCurrentUser = async (userId) => {
  const user = await findCurrentUserById(userId);

  return user;
};

export const updateUserProfileService = async (userId, data) => {
  if (data.email !== undefined) {
    const existingUser = await findUserByEmail(data.email, userId);

    if (existingUser) {
      throw new ApiError(409, "Email already exists");
    }
  }

  try {
    return await updateUserProfile(userId, data);
  } catch (error) {
    if (error.code === "P2002") {
      throw new ApiError(409, "Email already exists");
    }

    throw error;
  }
};
