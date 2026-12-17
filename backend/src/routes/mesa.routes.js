"use strict";
import { Router } from "express";
import {
  createMesa,
  deleteMesa,
  getMesaById,
  getMesas,
  updateMesa,
  updateMesaEstado,
} from "../controllers/mesa.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  mesaCreateValidation,
  mesaEstadoValidation,
  mesaQueryValidation,
  mesaUpdateValidation,
} from "../validations/mesa.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);

router.get("/", validate(mesaQueryValidation, "query"), getMesas);
router.get("/:id", validate(idParamSchema, "params"), getMesaById);
router.patch(
  "/:id/estado",
  requireRoles(ROLES.MESERO, ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(mesaEstadoValidation),
  updateMesaEstado,
);
router.post(
  "/",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(mesaCreateValidation),
  createMesa,
);
router.put(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(mesaUpdateValidation),
  updateMesa,
);
router.delete(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deleteMesa,
);

export default router;
