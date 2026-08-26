import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const generateRefreshToken = (user, sessionId) => {
  return jwt.sign(
    {
      sub: user.id,
      sessionId,
    },
    env.REFRESH_TOKEN_SECRET,
    {
      expiresIn: env.REFRESH_TOKEN_TTL,
    },
  );
};
