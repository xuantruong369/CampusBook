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
