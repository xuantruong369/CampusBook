import { Router } from "express";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import {
  rejectBookingController,
  cancelBookingController,
} from "../controllers/booking.controller.js";
import {
  rejectBookingParamsSchema,
  rejectBookingBodySchema,
  cancelBookingParamsSchema,
} from "../validators/booking.validator.js";
import { validate } from "../middleware/auth.middleware.js";

const router = Router();

router.patch(
  "/:id/reject",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(rejectBookingParamsSchema, "params"),
  validate(rejectBookingBodySchema),
  rejectBookingController,
);

router.patch(
  "/:id/cancel",
  protectedRoute,
  authorize(UserRole.LECTURER),
  validate(cancelBookingParamsSchema, "params"),
  cancelBookingController,
);

export default router;
