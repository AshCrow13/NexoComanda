"use strict";
import { Router } from "express";
import {
  createIngrediente,
  deleteIngrediente,
  getIngredienteById,
  getIngredientes,
  updateIngrediente,
} from "../controllers/ingrediente.controller.js";
import { authenticateJwt } from "../middlewares/authentication.middleware.js";
import { requireRoles } from "../middlewares/authorization.middleware.js";
import { idParamSchema, validate } from "../middlewares/validate.middleware.js";
import {
  ingredienteCreateValidation,
  ingredienteQueryValidation,
  ingredienteUpdateValidation,
} from "../validations/ingrediente.validation.js";
import { ROLES } from "../entity/Empleado.entity.js";

const router = Router();

router.use(
  authenticateJwt,
  requireRoles(ROLES.CHEF, ROLES.JEFE_COCINA, ROLES.ADMINISTRADOR),
);

router.get("/", validate(ingredienteQueryValidation, "query"), getIngredientes);
router.get("/:id", validate(idParamSchema, "params"), getIngredienteById);
router.post("/", validate(ingredienteCreateValidation), createIngrediente);
router.put(
  "/:id",
  validate(idParamSchema, "params"),
  validate(ingredienteUpdateValidation),
  updateIngrediente,
);
router.delete("/:id", validate(idParamSchema, "params"), deleteIngrediente);

export default router;
