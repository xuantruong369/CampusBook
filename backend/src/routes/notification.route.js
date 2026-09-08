import { Router } from "express";

import { protectedRoute } from "../middleware/protectedRoute.js";
import { validate } from "../middleware/auth.middleware.js";

import { getNotificationsSchema } from "../validators/notification.validator.js";
import { getNotificationsController } from "../controllers/notification.controller.js";

const router = Router();

router.use(protectedRoute);

router.get(
  "/",
  validate(getNotificationsSchema, "query"),
  getNotificationsController,
);

export default router;
