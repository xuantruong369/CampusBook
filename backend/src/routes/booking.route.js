import { Router } from "express";
import { UserRole } from "@prisma/client";

import { validate, validateParams, validateQuery } from "../middleware/auth.middleware.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";

import { createBooking, getMyBookings, getBookingList, getBookingDetail, approveBooking } from "../controllers/booking.controller.js";
import * as schema from "../validators/booking.validator.js";

const router = Router();

router.post(
  "/",
  protectedRoute,
  authorize(UserRole.LECTURER),
  validate(schema.createBookingSchema),
  createBooking,
);

router.get(
  "/my",
  protectedRoute,
  authorize(UserRole.LECTURER),
  getMyBookings,
);

router.get(
  "/",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateQuery(schema.bookingListQuerySchema),
  getBookingList,
);

router.get(
  "/:id",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateParams(schema.bookingDetailParamSchema),
  getBookingDetail,
);

router.patch(
  "/:id/approve",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validateParams(schema.bookingDetailParamSchema),
  approveBooking,
);

export default router;