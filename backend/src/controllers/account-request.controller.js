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

export const rejectAccountRequest = async (req, res, next) => {
  try {
    const accountRequestId = req.params.id;
    const adminUserId = req.user.id;
    const { rejectionReason } = req.body;

    const result = await accountRequestService.rejectAccountRequestService({
      requestId: accountRequestId,
      rejectionReason,
      adminId: adminUserId,
    });

    return res.status(200).json({
      success: true,
      message: "Account request rejected successfully",
      data: {
        id: result.id,
        status: result.status,
        rejectionReason: result.rejectionReason,
        reviewedBy: result.reviewedBy,
        reviewedAt: result.reviewedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getAccountRequestListController = async (req, res, next) => {
  try {
    const data = await accountRequestService.getAccountRequestList(req.query);

    return res.status(200).json({
      success: true,
      message: "Account requests retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getCountsByStatus = async (req, res, next) => {
  try {
    const data = await accountRequestService.getCountsByStatus();

    return res.status(200).json({
      success: true,
      message: "Account request counts retrieved successfully",
      data,
    });
  } catch (error) {
    next(error);
  }
};
