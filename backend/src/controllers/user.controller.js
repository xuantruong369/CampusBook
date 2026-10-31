import {
  getCurrentUser,
  updateUserProfileService,
} from "../services/user.service.js";

export const getCurrentUserProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const user = await getCurrentUser(userId);

    return res.status(200).json({
      success: true,
      message: "User profile retrieved successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

export const updateUserProfile = async (req, res, next) => {
  try {
    const user = await updateUserProfileService(req.user.id, req.body);

    return res.status(200).json({
      success: true,
      message: "User profile updated successfully",
      data: user,
    });
  } catch (error) {
    next(error);
  }
};
