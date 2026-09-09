import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/auth.middleware.js";
import { UserRole } from "@prisma/client";
import { getBookingStatisticsSchema } from "../validators/statistics.validator.js";
import { getBookingStatistics } from "../controllers/statistics.controller.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/bookings",
  authorize(UserRole.ADMIN),
  validate(getBookingStatisticsSchema, "query"),
  getBookingStatistics,
);

export default router;
