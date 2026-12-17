"use strict";
import { Router } from "express";
import { login, logout, me, updateMe } from "../controllers/auth.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
  loginValidation,
  updateProfileValidation,
} from "../validations/auth.validation.js";

const router = Router();

router.post("/login", validate(loginValidation), login);
router.post("/logout", logout);
router.get("/me", authenticateJwt, me);
router.patch(
  "/me",
  authenticateJwt,
  validate(updateProfileValidation),
  updateMe,
);

export default router;
