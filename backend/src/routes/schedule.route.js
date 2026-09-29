import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/auth.middleware.js";
import { inUseScheduleQuerySchema } from "../validators/schedule.validator.js";
import { getInUseFacilitiesController } from "../controllers/schedule.controller.js";
import { UserRole } from "@prisma/client";

const router = Router();

router.get(
  "/in-use",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(inUseScheduleQuerySchema, "query"),
  getInUseFacilitiesController,
);

export default router;
