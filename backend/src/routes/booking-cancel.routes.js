import { Router } from "express";
import { UserRole } from "@prisma/client";

import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";

import {
  validateCancelBooking,
  cancelBookingErrorHandler,
} from "../middleware/booking-cancel.middleware.js";

import { cancelBookingController } from "../controllers/booking-cancel.controller.js";

const router = Router();

router.patch(
  "/:id/cancel",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateCancelBooking,
  cancelBookingController,
  cancelBookingErrorHandler,
);

export default router;