import { Router } from "express";
import authRoutes from "./auth.route.js";
import lecturerRoute from "./lecturer.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/lecturers", lecturerRoute);

export default router;
