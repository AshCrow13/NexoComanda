"use strict";
import { Router } from "express";
import {
  createProveedor,
  deleteProveedor,
  getProveedorById,
  getProveedores,
  updateProveedor,
} from "../controllers/proveedor.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  proveedorCreateValidation,
  proveedorUpdateValidation,
} from "../validations/proveedor.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);

router.get(
  "/",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  getProveedores,
);
router.get(
  "/:id",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  getProveedorById,
);
router.post(
  "/",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(proveedorCreateValidation),
  createProveedor,
);
router.put(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(proveedorUpdateValidation),
  updateProveedor,
);
router.delete(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deleteProveedor,
);

export default router;
