import { Router } from "express";
import { UserRole } from "@prisma/client";

import { validate } from "../middleware/auth.middleware.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";

import {
  createBooking,
  getMyBookings,
  getBookingList,
  getBookingDetail,
  approveBooking,
} from "../controllers/booking.controller.js";
import * as schema from "../validators/booking.validator.js";

const router = Router();

router.use(protectedRoute);

router.post(
  "/",
  authorize(UserRole.LECTURER),
  validate(schema.createBookingSchema),
  createBooking,
);

router.get("/my", authorize(UserRole.LECTURER), getMyBookings);

router.get(
  "/",
  authorize(UserRole.ADMIN),
  validate(schema.bookingListQuerySchema, "query"),
  getBookingList,
);

router.get(
  "/:id",
  authorize(UserRole.ADMIN),
  validate(schema.bookingDetailParamSchema, "params"),
  getBookingDetail,
);

router.patch(
  "/:id/approve",
  authorize(UserRole.ADMIN),
  validate(schema.bookingDetailParamSchema, "params"),
  approveBooking,
);

export default router;
