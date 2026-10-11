import { getCurrentUser } from "../services/user.service.js";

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
