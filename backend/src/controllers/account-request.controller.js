import { getAccountRequestById } from "../services/account-request.service.js";

export const getAccountRequestController = async (req, res, next) => {
  try {
    const accountRequest = await getAccountRequestById(req.params.id);

    return res.status(200).json({
      success: true,
      message: "Account request retrieved successfully",
      data: accountRequest,
    });
  } catch (error) {
    next(error);
  }
};
