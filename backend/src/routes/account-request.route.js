import { Router } from "express";
import {
  approveAccountRequest,
  getAccountRequestController,
} from "../controllers/account-request.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/auth.middleware.js";
import { UserRole } from "@prisma/client";
import { getAccountRequestSchema } from "../validators/account-request.validator.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/:id",
  authorize(UserRole.ADMIN),
  validate(getAccountRequestSchema, "params"),
  getAccountRequestController,
);

router.patch("/:id/approve", authorize(UserRole.ADMIN), approveAccountRequest);

export default router;
