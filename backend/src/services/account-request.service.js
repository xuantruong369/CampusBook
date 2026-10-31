import * as accountRequestRepo from "../repositories/account-request.repository.js";
import ApiError from "../errors/ApiError.js";
import {
  AccountRequestStatus,
  NotificationType,
  UserRole,
  UserStatus,
} from "@prisma/client";
import {
  sendAccountApprovedEmail,
  sendAccountRejectedEmail,
} from "./email.service.js";
import { generateTemporaryPassword } from "../utils/generateTemporaryPassword.js";
import bcrypt from "bcrypt";
import prisma from "../config/database.js";

export const getAccountRequestById = async (id) => {
  const accountRequest = await accountRequestRepo.findAccountRequestById(id);

  if (!accountRequest) {
    throw new ApiError(404, "Account request not found");
  }

  return accountRequest;
};

export const approveAccountRequest = async (accountRequestId, adminUserId) => {
  const accountRequest =
    await accountRequestRepo.findAccountRequestById(accountRequestId);

  if (!accountRequest) {
    throw new ApiError(404, "Account request not found");
  }

  if (accountRequest.status !== AccountRequestStatus.PENDING) {
    throw new ApiError(409, "Account request has already been processed");
  }

  const existingUser = await accountRequestRepo.findUserByEmployeeCodeOrEmail(
    accountRequest.employeeCode,
    accountRequest.email,
  );

  if (existingUser) {
    throw new ApiError(
      409,
      "User with the same employee code or email already exists",
    );
  }

  const temporaryPassword = generateTemporaryPassword();

  const passwordHash = await bcrypt.hash(temporaryPassword, 10);

  const reviewedAt = new Date();

  const result = await prisma.$transaction(async (tx) => {
    const user = await accountRequestRepo.createUser(
      {
        employeeCode: accountRequest.employeeCode,
        fullName: accountRequest.fullName,
        email: accountRequest.email,
        phone: accountRequest.phone,
        department: accountRequest.department,
        passwordHash,
        role: UserRole.LECTURER,
        status: UserStatus.ACTIVE,
        mustChangePassword: true,
      },
      tx,
    );

    const approvedRequest = await accountRequestRepo.approveAccountRequest(
      accountRequest.id,
      adminUserId,
      reviewedAt,
      tx,
    );

    await accountRequestRepo.createAccountApprovedNotification(
      {
        userId: user.id,
        type: NotificationType.ACCOUNT_APPROVED,
        title: "Account approved",
        message:
          "Your CampusBook account has been approved. Please check your email for your temporary password.",
        referenceId: accountRequest.id,
        isRead: false,
      },
      tx,
    );

    return {
      user,
      accountRequest: approvedRequest,
    };
  });

  await sendAccountApprovedEmail({
    email: accountRequest.email,
    fullName: accountRequest.fullName,
    employeeCode: accountRequest.employeeCode,
    temporaryPassword,
  });

  return {
    ...result,
  };
};

export const rejectAccountRequestService = async ({
  requestId,
  rejectionReason,
  adminId,
}) => {
  const accountRequest =
    await accountRequestRepo.findAccountRequestById(requestId);

  if (!accountRequest) {
    throw new ApiError(404, "Account request not found");
  }

  if (accountRequest.status !== AccountRequestStatus.PENDING) {
    throw new ApiError(409, "Account request has already been processed");
  }

  const rejectedRequest = await accountRequestRepo.rejectAccountRequest(
    requestId,
    rejectionReason,
    adminId,
  );

  await sendAccountRejectedEmail({
    email: accountRequest.email,
    fullName: accountRequest.fullName,
    rejectionReason,
  });

  return rejectedRequest;
};

export const getAccountRequestList = async ({
  page = 1,
  limit = 10,
  status,
  search,
}) => {
  const filters = {
    status,
    search,
  };

  const [items, totalItems] = await Promise.all([
    accountRequestRepo.findAccountRequests({
      ...filters,
      skip: (page - 1) * limit,
      take: limit,
    }),
    accountRequestRepo.countAccountRequests(filters),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
    },
  };
};

export const getCountsByStatus = async () => {
  const statuses = Object.values(AccountRequestStatus);
  const groupedCounts = await accountRequestRepo.countByStatus();

  const counts = {
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
  };

  for (const item of groupedCounts) {
    if (statuses.includes(item.status)) {
      counts[item.status] = item._count._all;
    }
  }

  return {
    ...counts,
    total: statuses.reduce((sum, status) => sum + counts[status], 0),
  };
};
