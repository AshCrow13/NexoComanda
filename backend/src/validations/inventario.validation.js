"use strict";
import Joi from "joi";
import { ESTADOS_INVENTARIO } from "../entity/Inventario.entity.js";

export const inventarioCreateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100).required(),
  fecha: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .default(() => new Date().toISOString().slice(0, 10)),
  estado: Joi.string()
    .valid(...ESTADOS_INVENTARIO)
    .default("activo"),
  proveedorID: Joi.number().integer().positive().allow(null).optional(),
  empleadoID: Joi.number().integer().positive().allow(null).optional(),
});

export const inventarioUpdateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100).optional(),
  fecha: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  estado: Joi.string()
    .valid(...ESTADOS_INVENTARIO)
    .optional(),
  proveedorID: Joi.number().integer().positive().allow(null).optional(),
  empleadoID: Joi.number().integer().positive().allow(null).optional(),
}).min(1);
