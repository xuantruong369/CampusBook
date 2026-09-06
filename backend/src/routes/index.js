import { Router } from "express";
import authRoutes from "./auth.route.js";
import bookingRoutes from "./booking.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/bookings", bookingRoutes);

export default router;
