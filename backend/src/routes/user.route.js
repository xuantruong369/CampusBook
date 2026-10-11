import { Router } from "express";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { getCurrentUserProfile } from "../controllers/user.controller.js";
const router = Router();

router.use(protectedRoute);

router.get("/me", getCurrentUserProfile);

export default router;
