import { Router } from "express";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { getInUseFacilitiesController } from "../controllers/schedule-inuse.controller.js";
import { scheduleInUseErrorHandler } from "../middleware/schedule-inuse.middleware.js";

const router = Router();
router.get("/", protectedRoute, authorize(UserRole.ADMIN),
  getInUseFacilitiesController, scheduleInUseErrorHandler);
export default router;
