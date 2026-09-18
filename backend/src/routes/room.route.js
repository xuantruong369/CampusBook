import { Router } from "express";
import { UserRole } from "@prisma/client";

import { validate } from "../middleware/auth.middleware.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";

import { getRoomList } from "../controllers/room.controller.js";
import * as schema from "../validators/room.validator.js";

const router = Router();

router.get(
  "/",
  protectedRoute,
  authorize(UserRole.LECTURER, UserRole.ADMIN),
  validate(schema.roomListSchema, "query"),
  getRoomList,
);

export default router;