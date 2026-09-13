import * as accountRequestService from "../services/account-request.service.js";

export const getAccountRequestController = async (req, res, next) => {
  try {
    const accountRequest = await accountRequestService.getAccountRequestById(
      req.params.id,
    );

    return res.status(200).json({
      success: true,
      message: "Account request retrieved successfully",
      data: accountRequest,
    });
  } catch (error) {
    next(error);
  }
};

export const approveAccountRequest = async (req, res, next) => {
  try {
    const accountRequestId = req.params.id;
    const adminUserId = req.user.id;

    const result = await accountRequestService.approveAccountRequest(
      accountRequestId,
      adminUserId,
    );

    return res.status(200).json({
      success: true,
      message: "Account request approved successfully",
      data: {
        accountRequest: result.accountRequest,
        user: result.user,
      },
    });
  } catch (error) {
    next(error);
  }
};
