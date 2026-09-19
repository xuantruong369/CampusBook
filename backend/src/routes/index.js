import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";
import accountRequestRoutes from "./account-request.route.js";
import scheduleAvailableRoutes from "./schedule-available.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);
router.use("/account-requests", accountRequestRoutes);
router.use("/schedule/available", scheduleAvailableRoutes);

export default router;
