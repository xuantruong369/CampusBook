import express from "express";
import { getRooms } from "../controllers/room.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";
import { getRoomDetail } from "../controllers/room.controller.js";

const router = express.Router();

router.get("/", protectedRoute, getRooms);

router.get("/:id", protectedRoute ,getRoomDetail);

export default router;