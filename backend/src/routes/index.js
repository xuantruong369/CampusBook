import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";
import accountRequestRoutes from "./account-request.route.js";
import scheduleRoutes from "./schedule.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);
router.use("/account-requests", accountRequestRoutes);
router.use("/schedule", scheduleRoutes);

export default router;
