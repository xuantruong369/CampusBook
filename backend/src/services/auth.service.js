import { UserStatus } from "@prisma/client";
import ApiError from "../errors/ApiError.js";
import * as authRepo from "../repositories/auth.repository.js";
import { generateAccessToken } from "../utils/generateAccessToken.js";
import { generateRefreshToken } from "../utils/generateRefreshToken.js";
import { randomUUID } from "crypto";
import { hashToken } from "../utils/hashToken.js";
import { addDays } from "../utils/addDays.js";
import { env } from "../config/env.js";
import bcrypt from "bcrypt";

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
