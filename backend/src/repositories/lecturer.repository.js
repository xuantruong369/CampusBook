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

export const findLecturerById = (id, db = prisma) => {
  return db.user.findFirst({
    where: {
      id,
      role: "LECTURER",
    },
    select: {
      id: true,
      role: true,
      status: true,
    },
  });
};

export const updateLecturerStatus = (
  id,
  currentStatus,
  status,
  db = prisma,
) => {
  return db.user.updateMany({
    where: {
      id,
      role: "LECTURER",
      status: currentStatus,
    },
    data: {
      status,
    },
  });
};

export const revokeActiveSessions = (userId, db = prisma) => {
  return db.session.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

export const countLecturersByStatus = async (db = prisma) => {
  return db.user.groupBy({
    by: ["status"],
    where: {
      role: "LECTURER",
    },
    _count: {
      _all: true,
    },
  });
};
