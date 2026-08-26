import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, env.REFRESH_TOKEN_SECRET);
};
