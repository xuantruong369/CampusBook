import { Router } from "express";
import { UserRole } from "@prisma/client";

import { validate } from "../middleware/auth.middleware.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";

import { 
    getRoomList,
    getRoomDetail,
    createRoom,
    updateRoom,
    deleteRoom
 } from "../controllers/room.controller.js";
import * as schema from "../validators/room.validator.js";

const router = Router();

router.get(
  "/",
  protectedRoute,
  authorize(UserRole.LECTURER, UserRole.ADMIN),
  validate(schema.roomListSchema, "query"),
  getRoomList,
);
router.get(
  "/:id",
  protectedRoute,
  authorize(UserRole.LECTURER, UserRole.ADMIN),
  validate(schema.roomDetailSchema, "params"),
  getRoomDetail,
);
router.post(
  "/",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(schema.roomCreateSchema),
  createRoom,
);
router.put(
  "/:id",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(schema.roomUpdateParamsSchema, "params"),
  validate(schema.roomUpdateSchema),
  updateRoom,
);
router.delete(
  "/:id",
  protectedRoute,
  authorize(UserRole.ADMIN),
  validate(schema.roomDetailSchema, "params"),
  deleteRoom,
);
export default router;