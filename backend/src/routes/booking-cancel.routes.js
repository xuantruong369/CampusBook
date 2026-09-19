import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import {
  validateCancelBooking,
  cancelBookingErrorHandler,
} from "../middleware/booking-cancel.middleware.js";
import { cancelBookingController } from "../controllers/booking-cancel.controller.js";

const router = Router();

router.patch(
  "/:id/cancel",
  protectedRoute,
  validateCancelBooking,
  cancelBookingController,
  cancelBookingErrorHandler,
);

export default router;
