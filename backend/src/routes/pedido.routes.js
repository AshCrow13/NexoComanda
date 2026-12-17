"use strict";
import { Router } from "express";
import {
  createPedido,
  deletePedido,
  getPedidoById,
  getPedidos,
  updatePedidoEstado,
} from "../controllers/pedido.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  pedidoCreateValidation,
  pedidoEstadoValidation,
  pedidoQueryValidation,
} from "../validations/pedido.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);

router.get("/", validate(pedidoQueryValidation, "query"), getPedidos);
router.get("/:id", validate(idParamSchema, "params"), getPedidoById);
router.post(
  "/",
  requireRoles(ROLES.MESERO, ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(pedidoCreateValidation),
  createPedido,
);
router.patch(
  "/:id/estado",
  requireRoles(
    ROLES.MESERO,
    ROLES.CHEF,
    ROLES.JEFE_COCINA,
    ROLES.ADMINISTRADOR,
  ),
  validate(idParamSchema, "params"),
  validate(pedidoEstadoValidation),
  updatePedidoEstado,
);
router.delete(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deletePedido,
);

export default router;
