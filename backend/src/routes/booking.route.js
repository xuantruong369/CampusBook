import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { createBooking, getMyBookings, getAllBookings, getBookingById, approveBooking, } from "../controllers/booking.controller.js";
import * as schema from "../validators/booking.validator.js";

const router = Router();

router.post(
  "/",
  protectedRoute,
  validate(schema.createBookingSchema),
  createBooking,
);

router.get(
  "/my",
  protectedRoute,
  getMyBookings,
);

router.get(
  "/",
  protectedRoute,
  getAllBookings,
);

router.get(
  "/:id",
  protectedRoute,
  getBookingById,
);

router.patch(
  "/:id/approve",
  protectedRoute,
  approveBooking,
);

export default router;