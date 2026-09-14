import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { UserRole } from "@prisma/client";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { getLecturersQuerySchema } from "../validators/lecturer.validator.js";
import { getLecturersController } from "../controllers/lecturer.controller.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/",
  authorize(UserRole.ADMIN),
  validate(getLecturersQuerySchema, "query"),
  getLecturersController,
);

export default router;
