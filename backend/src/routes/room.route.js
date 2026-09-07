import express from "express";
import { getRooms } from "../controllers/room.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";

const router = express.Router();

router.get("/", protectedRoute, getRooms);

export default router;