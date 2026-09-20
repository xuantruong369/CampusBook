import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";
import accountRequestRoutes from "./account-request.route.js";
import scheduleInUseRoutes from "./schedule-inuse.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);
router.use("/account-requests", accountRequestRoutes);
router.use("/schedule/in-use", scheduleInUseRoutes);

export default router;
