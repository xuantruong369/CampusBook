import { Router } from "express";
import { getBookingStatistics } from "../controllers/statistics.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { UserRole } from "@prisma/client";

const router = Router();

router.get(
  "/bookings",
  protectedRoute,
  authorize(UserRole.ADMIN),
  getBookingStatistics,
);

export default router;
