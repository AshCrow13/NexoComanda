"use strict";
import { Router } from "express";
import {
  createEmpleado,
  deleteEmpleado,
  getEmpleadoById,
  getEmpleados,
  getEmpleadosDirectorio,
  updateEmpleado,
} from "../controllers/empleado.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  empleadoCreateValidation,
  empleadoQueryValidation,
  empleadoUpdateValidation,
} from "../validations/empleado.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);

router.get(
  "/directorio",
  requireRoles(ROLES.ADMINISTRADOR, ROLES.JEFE_COCINA),
  getEmpleadosDirectorio,
);

router.get(
  "/",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(empleadoQueryValidation, "query"),
  getEmpleados,
);
router.get(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  getEmpleadoById,
);
router.post(
  "/",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(empleadoCreateValidation),
  createEmpleado,
);
router.put(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(empleadoUpdateValidation),
  updateEmpleado,
);
router.delete(
  "/:id",
  requireRoles(ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deleteEmpleado,
);

export default router;
