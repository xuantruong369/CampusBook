import { Router } from "express";
import { validateLogin } from "../middleware/auth.middleware.js";
import { login } from "../controllers/auth.controller.js";

const router = Router();

router.post("/login", validateLogin, login);

export default router;
