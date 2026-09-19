import { Router } from "express";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import {
  validateScheduleAvailable,
  scheduleAvailableErrorHandler,
} from "../middleware/schedule-available.middleware.js";
import { getAvailableScheduleController } from "../controllers/schedule-available.controller.js";

const router = Router();
router.get(
  "/",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateScheduleAvailable,
  getAvailableScheduleController,
  scheduleAvailableErrorHandler,
);
export default router;
