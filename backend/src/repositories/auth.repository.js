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
