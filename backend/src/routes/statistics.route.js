import { Router } from "express";
import {
  getBookingStatistics,
  getRoomUsageStatistics,
  getUsageStatisticsController,
} from "../controllers/statistics.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { UserRole } from "@prisma/client";
import {
  roomUsageStatisticsQuerySchema,
  usageStatisticsSchema,
} from "../validators/statistics.validator.js";
import { validate } from "../middleware/auth.middleware.js";

const router = Router();

router.use(protectedRoute);

router.get("/bookings", authorize(UserRole.ADMIN), getBookingStatistics);

router.get(
  "/rooms",
  authorize(UserRole.ADMIN),
  validate(roomUsageStatisticsQuerySchema, "query"),
  getRoomUsageStatistics,
);

router.get(
  "/usage",
  authorize(UserRole.ADMIN),
  validate(usageStatisticsSchema, "query"),
  getUsageStatisticsController,
);

export default router;
