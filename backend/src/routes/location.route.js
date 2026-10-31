import { Router } from "express";
import { UserRole } from "@prisma/client";

import {
  getLocationFloorList,
  getLocationList,
} from "../controllers/location.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/auth.middleware.js";
import { locationParamsSchema } from "../validators/location.validator.js";

const router = Router();

router.use(protectedRoute, authorize(UserRole.ADMIN));

router.get("/", getLocationList);
router.get(
  "/:locationId/floors",
  validate(locationParamsSchema, "params"),
  getLocationFloorList,
);

export default router;
