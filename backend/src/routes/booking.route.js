import { Router } from "express";
import { UserRole } from "@prisma/client";

import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { cancelBookingController } from "../controllers/booking.controller.js";
import { validate } from "../middleware/auth.middleware.js";
import { cancelBookingParamsSchema } from "../validators/booking.validator.js";

const router = Router();

router.patch(
  "/:id/cancel",
  protectedRoute,
  authorize(UserRole.LECTURER),
  validate(cancelBookingParamsSchema, "params"),
  cancelBookingController,
);

export default router;
