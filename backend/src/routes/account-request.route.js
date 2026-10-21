import { Router } from "express";
import {
  approveAccountRequest,
  getAccountRequestController,
  rejectAccountRequest,
  getAccountRequestListController,
  getCountsByStatus,
} from "../controllers/account-request.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/auth.middleware.js";
import { UserRole } from "@prisma/client";
import * as accountRequestSchema from "../validators/account-request.validator.js";

const router = Router();

router.use(protectedRoute);

router.get("/counts", authorize(UserRole.ADMIN), getCountsByStatus);

router.get(
  "/:id",
  authorize(UserRole.ADMIN),
  validate(accountRequestSchema.getAccountRequestSchema, "params"),
  getAccountRequestController,
);

router.patch(
  "/:id/approve",
  authorize(UserRole.ADMIN),
  validate(accountRequestSchema.approveAccountRequestSchema, "params"),
  approveAccountRequest,
);

router.patch(
  "/:id/reject",
  authorize(UserRole.ADMIN),
  validate(accountRequestSchema.rejectAccountRequestParamsSchema, "params"),
  validate(accountRequestSchema.rejectAccountRequestBodySchema),
  rejectAccountRequest,
);

router.get(
  "/",
  authorize(UserRole.ADMIN),
  validate(accountRequestSchema.getAccountRequestListQuerySchema, "query"),
  getAccountRequestListController,
);

export default router;
