import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";
import accountRequestRoutes from "./account-request.route.js";
import roomRoutes from "./room.route.js";
import bookingRoutes from "./booking.route.js";
import scheduleRoutes from "./schedule.route.js";
import notificationRoutes from "./notification.route.js";
import statisticsRoute from "./statistics.route.js";
import userRoutes from "./user.route.js";
import locationRoutes from "./location.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);
router.use("/account-requests", accountRequestRoutes);
router.use("/rooms", roomRoutes);
router.use("/locations", locationRoutes);
router.use("/bookings", bookingRoutes);
router.use("/schedule", scheduleRoutes);
router.use("/notifications", notificationRoutes);
router.use("/statistics", statisticsRoute);
router.use("/users", userRoutes);

export default router;
