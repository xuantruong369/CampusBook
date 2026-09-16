import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import {
  login,
  requestAccount,
  changePassword,
  logout,
  refreshAccessToken,
} from "../controllers/auth.controller.js";
import * as schema from "../validators/auth.validator.js";
import { protectedRoute } from "../middleware/protectedRoute.js";

const router = Router();

router.post("/login", validate(schema.loginSchema), login);

router.post(
  "/request-account",
  validate(schema.requestAccountSchema),
  requestAccount,
);

router.post("/refresh", refreshAccessToken);

router.post("/logout", logout);

router.use(protectedRoute);

router.patch(
  "/change-password",
  validate(schema.changePasswordSchema),
  changePassword,
);

export default router;
