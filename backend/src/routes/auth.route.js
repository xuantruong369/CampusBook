import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import { login } from "../controllers/auth.controller.js";
import * as schema from "../validators/auth.validator.js";

const router = Router();

router.post("/login", validate(schema.loginSchema), login);

export default router;
