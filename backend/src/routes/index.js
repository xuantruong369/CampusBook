import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";
import accountRequestRoutes from "./account-request.route.js";
import roomRoutes from "./room.route.js";
import bookingRoutes from "./booking.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);
router.use("/account-requests", accountRequestRoutes);
router.use("/rooms", roomRoutes);
router.use("/bookings", bookingRoutes);

export default router;
