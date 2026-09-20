import { Router } from "express";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import {
  validateRejectBooking,
  rejectBookingErrorHandler,
} from "../middleware/booking-reject.middleware.js";
import { rejectBookingController } from "../controllers/booking-reject.controller.js";

const router = Router();

router.patch(
  "/:id/reject",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateRejectBooking,
  rejectBookingController,
  rejectBookingErrorHandler,
);

export default router;
