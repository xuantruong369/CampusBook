import prisma from "../config/database.js";

export const findLecturers = ({ where, orderBy, skip, take }) => {
  return prisma.user.findMany({
    where,
    orderBy,
    skip,
    take,

    select: {
      id: true,
      employeeCode: true,
      fullName: true,
      email: true,
      phone: true,
      department: true,
      status: true,
    },
  });
};

export const countLecturers = ({ where }) => {
  return prisma.user.count({
    where,
  });
};
