import { NotificationType, UserStatus } from "@prisma/client";
import ApiError from "../errors/ApiError.js";
import * as authRepo from "../repositories/auth.repository.js";
import { generateAccessToken } from "../utils/generateAccessToken.js";
import { generateRefreshToken } from "../utils/generateRefreshToken.js";
import { randomUUID } from "crypto";
import { hashToken } from "../utils/hashToken.js";
import { addDays } from "../utils/addDays.js";
import { env } from "../config/env.js";
import bcrypt from "bcrypt";
import prisma from "../config/database.js";
import { assignAdminId } from "../utils/assignAdminId.js";
import { verifyRefreshToken } from "../utils/verifyRefreshToken.js";

export const login = async ({ email, password }) => {
  const user = await authRepo.findUserByEmail(email);

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (user.status === UserStatus.INACTIVE) {
    throw new ApiError(403, "Account is inactive");
  }

  const passwordCorrect = await bcrypt.compare(password, user.passwordHash);

  if (!passwordCorrect) {
    throw new ApiError(401, "Invalid email or password");
  }

  const accessToken = generateAccessToken(user);

  const sessionId = randomUUID();
  const refreshToken = generateRefreshToken(user, sessionId);
  const refreshTokenHash = hashToken(refreshToken);

  await authRepo.createSession({
    id: sessionId,
    userId: user.id,
    refreshTokenHash,
    expiresAt: addDays(env.REFRESH_TOKEN_TTL),
  });

  return {
    accessToken,
    refreshToken,
    user,
  };
};

export const requestAccount = async ({
  employeeCode,
  fullName,
  email,
  phone,
  department,
}) => {
  const user = await authRepo.findByEmployeeCodeOrEmail({
    employeeCode,
    email,
  });

  if (user) {
    throw new ApiError(409, "Account already exists");
  }

  const requestAccount = await authRepo.findPendingByEmployeeCodeOrEmail({
    employeeCode,
    email,
  });

  if (requestAccount) {
    throw new ApiError(409, "Account request is already pending");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const accountRequest = await authRepo.createAccountRequests({
        employeeCode,
        fullName,
        email,
        phone,
        department,
        db: tx,
      });

      await authRepo.createNotification(
        {
          userId: assignAdminId(),
          type: NotificationType.ACCOUNT_REQUESTED,
          title: "Có yêu cầu cấp tài khoản mới",
          message: `${fullName} đã gửi yêu cầu cấp tài khoản.`,
          referenceId: accountRequest.id,
        },
        tx,
      );

      return accountRequest;
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw new ApiError(409, "Account request is already pending");
    }

    throw error;
  }
};

export const changePassword = async ({
  user,
  currentPassword,
  newPassword,
}) => {
  const isCurrentPasswordValid = await bcrypt.compare(
    currentPassword,
    user.passwordHash,
  );

  if (!isCurrentPasswordValid) {
    throw new ApiError(401, "Current password is incorrect");
  }

  const newPasswordHash = await bcrypt.hash(newPassword, 10);

  await authRepo.updatePasswordHash(user.id, newPasswordHash);
};

export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      throw new ApiError(401, "Refresh token expired");
    }

    throw new ApiError(401, "Invalid refresh token");
  }

  const { sub: userId, sessionId } = payload;

  if (!userId || !sessionId) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const session = await authRepo.findSessionByIdWithUser(sessionId);

  if (!session || session.userId !== userId) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (session.revokedAt !== null) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (session.expiresAt <= new Date()) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const hashedRefreshToken = hashToken(refreshToken);

  if (hashedRefreshToken !== session.refreshTokenHash) {
    throw new ApiError(401, "Invalid refresh token");
  }

  if (session.user.status === UserStatus.INACTIVE) {
    throw new ApiError(403, "Account is inactive");
  }

  const accessToken = generateAccessToken(session.user);

  return {
    accessToken,
  };
};

export const logout = async (refreshToken) => {
  if (!refreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  let payload;

  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (error) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const { sessionId } = payload;

  if (!sessionId) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const session = await authRepo.findSessionById(sessionId);

  if (!session) {
    throw new ApiError(401, "Invalid session");
  }

  if (session.revokedAt) {
    throw new ApiError(401, "Session has been revoked");
  }

  const hashedRefreshToken = hashToken(refreshToken);

  if (hashedRefreshToken !== session.refreshTokenHash) {
    throw new ApiError(401, "Invalid refresh token");
  }

  await authRepo.revokeSessionById(session.id);
};
