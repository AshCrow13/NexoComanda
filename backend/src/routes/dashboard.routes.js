"use strict";
import { Router } from "express";
import { getDashboardResumen } from "../controllers/dashboard.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";

const router = Router();

router.use(authenticateJwt);
router.get("/resumen", getDashboardResumen);

export default router;
