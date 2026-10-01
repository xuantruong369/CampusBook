import { Router } from "express";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/auth.middleware.js";
import { getSchedule } from "../controllers/schedule.controller.js";
import { scheduleQuerySchema } from "../validators/schedule.validator.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/",
  authorize(UserRole.ADMIN),
  validate(scheduleQuerySchema, "query"),
  getSchedule,
);

export default router;
