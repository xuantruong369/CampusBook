import { Router } from "express";
import { validate } from "../middleware/auth.middleware.js";
import { login, requestAccount } from "../controllers/auth.controller.js";
import * as schema from "../validators/auth.validator.js";

const router = Router();

router.post("/login", validate(schema.loginSchema), login);
router.post(
  "/request-account",
  validate(schema.requestAccountSchema),
  requestAccount,
);

export default router;
