import { Router } from "express";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import {
  validateScheduleList,
  scheduleListErrorHandler,
} from "../middleware/schedule-list.middleware.js";
import { getScheduleController } from "../controllers/schedule-list.controller.js";

const router = Router();
router.get(
  "/",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateScheduleList,
  getScheduleController,
  scheduleListErrorHandler,
);
export default router;
