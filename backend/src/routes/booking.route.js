import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { createBooking } from "../controllers/booking.controller.js";
import * as schema from "../validators/booking.validator.js";

const router = Router();

router.post(
  "/",
  protectedRoute,
  validate(schema.createBookingSchema),
  createBooking,
);

export default router;