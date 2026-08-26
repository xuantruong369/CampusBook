import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const verifyAccessToken = (token) => {
  return jwt.verify(token, env.ACCESS_TOKEN_SECRET);
};
