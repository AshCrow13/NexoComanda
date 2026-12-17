"use strict";
import { Router } from "express";
import {
  exportPedidosCsv,
  getDashboardResumen,
} from "../controllers/dashboard.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { pedidoQueryValidation } from "../validations/pedido.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);
router.get("/resumen", getDashboardResumen);
router.get(
  "/export/pedidos",
  requireRoles(ROLES.ADMINISTRADOR, ROLES.JEFE_COCINA),
  validate(pedidoQueryValidation, "query"),
  exportPedidosCsv,
);

export default router;
