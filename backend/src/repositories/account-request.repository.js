import { AccountRequestStatus } from "@prisma/client";
import prisma from "../config/database.js";

export const findAccountRequestById = (id) => {
  return prisma.accountRequest.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      employeeCode: true,
      fullName: true,
      email: true,
      phone: true,
      department: true,
      status: true,
      reviewedBy: true,
      reviewedAt: true,
      rejectionReason: true,
      createdAt: true,
    },
  });
};

export const findUserByEmployeeCodeOrEmail = (employeeCode, email) => {
  return prisma.user.findFirst({
    where: {
      OR: [{ employeeCode }, { email }],
    },
  });
};

export const createUser = (data, db = prisma) => {
  return db.user.create({
    data,
    select: {
      id: true,
      employeeCode: true,
      fullName: true,
      email: true,
      phone: true,
      department: true,
      role: true,
      status: true,
      mustChangePassword: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

export const approveAccountRequest = (
  id,
  reviewedBy,
  reviewedAt,
  db = prisma,
) => {
  return db.accountRequest.update({
    where: { id },
    data: {
      status: AccountRequestStatus.APPROVED,
      reviewedBy,
      reviewedAt,
      rejectionReason: null,
    },
  });
};

export const createAccountApprovedNotification = (data, db = prisma) => {
  return db.notification.create({
    data,
  });
};

export const rejectAccountRequest = (id, rejectionReason, reviewedBy) => {
  return prisma.accountRequest.update({
    where: { id },
    data: {
      status: AccountRequestStatus.REJECTED,
      rejectionReason,
      reviewedBy,
      reviewedAt: new Date(),
    },
  });
};
