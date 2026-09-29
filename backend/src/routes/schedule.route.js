import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { availablesScheduleSchema } from "../validators/schedule.validator.js";
import { validate } from "../middleware/auth.middleware.js";
import { getAvailableScheduleController } from "../controllers/schedule.controller.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/available",
  protectedRoute,
  validate(availablesScheduleSchema, "query"),
  getAvailableScheduleController,
);

export default router;
