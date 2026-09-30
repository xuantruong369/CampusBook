import { Router } from "express";

import { protectedRoute } from "../middleware/protectedRoute.js";
import { validate } from "../middleware/auth.middleware.js";

import {
  getNotificationsSchema,
  markNotificationAsReadSchema,
} from "../validators/notification.validator.js";
import {
  getNotificationsController,
  markAsRead,
} from "../controllers/notification.controller.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/",
  validate(getNotificationsSchema, "query"),
  getNotificationsController,
);

router.patch(
  "/:id/read",
  validate(markNotificationAsReadSchema, "params"),
  markAsRead,
);

export default router;
