import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";
import notificationRoutes from "./notification.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);
router.use("/notifications", notificationRoutes);

export default router;
