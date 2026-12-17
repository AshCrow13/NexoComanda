"use strict";
import { Router } from "express";
import {
  createTurno,
  deleteTurno,
  getTurnoById,
  getTurnos,
  updateTurno,
} from "../controllers/turno.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  turnoCreateValidation,
  turnoQueryValidation,
  turnoUpdateValidation,
} from "../validations/turno.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(authenticateJwt);

router.get("/", validate(turnoQueryValidation, "query"), getTurnos);
router.get("/:id", validate(idParamSchema, "params"), getTurnoById);
router.post(
  "/",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(turnoCreateValidation),
  createTurno,
);
router.put(
  "/:id",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  validate(turnoUpdateValidation),
  updateTurno,
);
router.delete(
  "/:id",
  requireRoles(ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
  validate(idParamSchema, "params"),
  deleteTurno,
);

export default router;
