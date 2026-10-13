import prisma from "../config/database.js";

const userProfileSelect = {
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
};

export const findCurrentUserById = async (userId) => {
  return prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: userProfileSelect,
  });
};

export const findUserByEmail = (email, excludeUserId, db = prisma) => {
  return db.user.findFirst({
    where: {
      email: {
        equals: email,
        mode: "insensitive",
      },
      id: {
        not: excludeUserId,
      },
    },
    select: {
      id: true,
    },
  });
};

export const updateUserProfile = (userId, data, db = prisma) => {
  return db.user.update({
    where: {
      id: userId,
    },
    data,
    select: userProfileSelect,
  });
};
