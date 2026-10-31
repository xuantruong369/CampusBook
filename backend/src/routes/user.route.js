import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import {
  getCurrentUserProfile,
  updateUserProfile,
} from "../controllers/user.controller.js";
import { validate } from "../middleware/auth.middleware.js";
import { updateUserProfileSchema } from "../validators/user.repository.js";

const router = Router();

router.use(protectedRoute);

router.get("/me", getCurrentUserProfile);
router.patch("/me", validate(updateUserProfileSchema), updateUserProfile);

export default router;
