import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import {
  getLecturersQuerySchema,
  updateLecturerStatusBodySchema,
  updateLecturerStatusParamsSchema,
} from "../validators/lecturer.validator.js";
import * as lecturerController from "../controllers/lecturer.controller.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/",
  authorize(UserRole.ADMIN),
  validate(getLecturersQuerySchema, "query"),
  lecturerController.getLecturersController,
);

router.patch(
  "/:id/status",
  authorize(UserRole.ADMIN),
  validate(updateLecturerStatusParamsSchema, "params"),
  validate(updateLecturerStatusBodySchema),
  lecturerController.updateLecturerStatus,
);

router.get(
  "/counts",
  authorize(UserRole.ADMIN),
  lecturerController.getLecturerCountsController,
);

export default router;
