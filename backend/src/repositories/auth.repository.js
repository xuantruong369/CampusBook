import prisma from "../config/database.js";

export const findUserByEmail = (email) => {
  return prisma.user.findUnique({
    where: { email },
  });
};

export const createSession = (data, db = prisma) => {
  return db.session.create({
    data,
  });
};

export const findByEmployeeCodeOrEmail = ({ employeeCode, email }) => {
  return prisma.user.findFirst({
    where: {
      OR: [{ employeeCode }, { email }],
    },
  });
};

export const findPendingByEmployeeCodeOrEmail = ({ employeeCode, email }) => {
  return prisma.accountRequest.findFirst({
    where: {
      status: "PENDING",
      OR: [{ employeeCode }, { email }],
    },
  });
};

export const createAccountRequests = ({
  employeeCode,
  fullName,
  email,
  phone,
  department,
  db = prisma,
}) => {
  return db.accountRequest.create({
    data: {
      employeeCode,
      fullName,
      email,
      phone,
      department,
    },
  });
};

export const createNotification = (data, db = prisma) => {
  return db.notification.create({
    data,
  });
};
