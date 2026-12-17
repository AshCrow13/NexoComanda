"use strict";
import { Router } from "express";
import {
  createPlato,
  deletePlato,
  getPlatoById,
  getPlatos,
  updatePlato,
} from "../controllers/plato.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  platoCreateValidation,
  platoQueryValidation,
  platoUpdateValidation,
} from "../validations/plato.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

// Carta pública
router.get("/", validate(platoQueryValidation, "query"), getPlatos);
router.get("/:id", validate(idParamSchema, "params"), getPlatoById);

// Gestión protegida para Jefe de Cocina y Administrador
router.post(
  "/",
  authenticateJwt,
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(platoCreateValidation),
  createPlato,
);
router.put(
  "/:id",
  authenticateJwt,
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(platoUpdateValidation),
  updatePlato,
);
router.delete(
  "/:id",
  authenticateJwt,
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deletePlato,
);

export default router;
