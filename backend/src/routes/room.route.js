import express from "express";
import {getRooms,
        getRoomDetail,
        createRoom,     } from "../controllers/room.controller.js";
import { protectedRoute } from "../middleware/protectedRoute.js";

const router = express.Router();

router.get("/", protectedRoute, getRooms);

router.get("/:id", protectedRoute ,getRoomDetail);

router.post("/",protectedRoute,createRoom,);

export default router;