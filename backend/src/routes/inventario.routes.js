"use strict";
import { Router } from "express";
import {
  createInventario,
  deleteInventario,
  getInventarioById,
  getInventarios,
  updateInventario,
} from "../controllers/inventario.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  inventarioCreateValidation,
  inventarioUpdateValidation,
} from "../validations/inventario.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);

router.get(
  "/",
  requireRoles(ROLES.CHEF, ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  getInventarios,
);
router.get(
  "/:id",
  requireRoles(ROLES.CHEF, ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  getInventarioById,
);
router.post(
  "/",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(inventarioCreateValidation),
  createInventario,
);
router.put(
  "/:id",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(inventarioUpdateValidation),
  updateInventario,
);
router.delete(
  "/:id",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deleteInventario,
);

export default router;
