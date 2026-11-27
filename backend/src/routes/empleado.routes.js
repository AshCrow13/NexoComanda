"use strict";
import { Router } from "express";
import {
  createEmpleado,
  deleteEmpleado,
  getEmpleadoById,
  getEmpleados,
  updateEmpleado,
} from "../controllers/empleado.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  empleadoCreateValidation,
  empleadoUpdateValidation,
} from "../validations/empleado.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt, requireRoles(ROLES.ADMINISTRADOR));

router.get("/", getEmpleados);
router.get("/:id", validate(idParamSchema, "params"), getEmpleadoById);
router.post("/", validate(empleadoCreateValidation), createEmpleado);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(empleadoUpdateValidation),
  updateEmpleado
);
router.delete("/:id", validate(idParamSchema, "params"), deleteEmpleado);

export default router;
