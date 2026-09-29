import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import {
  availablesScheduleSchema,
  inUseScheduleQuerySchema,
} from "../validators/schedule.validator.js";
import { validate } from "../middleware/auth.middleware.js";
import {
  getAvailableScheduleController,
  getInUseFacilitiesController,
} from "../controllers/schedule.controller.js";
import { UserRole } from "@prisma/client";

const router = Router();

router.use(protectedRoute);

router.get(
  "/available",
  validate(availablesScheduleSchema, "query"),
  getAvailableScheduleController,
);

router.get(
  "/in-use",
  authorize(UserRole.ADMIN),
  validate(inUseScheduleQuerySchema, "query"),
  getInUseFacilitiesController,
);

export default router;
