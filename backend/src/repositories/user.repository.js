import prisma from "../config/database.js";

export const findCurrentUserById = async (userId) => {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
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
