"use strict";
import Joi from "joi";
import { ESTADOS_MESA } from "../entity/Mesa.entity.js";

export const mesaCreateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(60).required(),
  capacidad: Joi.number().integer().min(1).max(30).default(4),
  estado: Joi.string()
    .valid(...ESTADOS_MESA)
    .default("disponible"),
});

export const mesaUpdateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(60).optional(),
  capacidad: Joi.number().integer().min(1).max(30).optional(),
  estado: Joi.string()
    .valid(...ESTADOS_MESA)
    .optional(),
}).min(1);

export const mesaEstadoValidation = Joi.object({
  estado: Joi.string()
    .valid(...ESTADOS_MESA)
    .required(),
});

export const mesaQueryValidation = Joi.object({
  estado: Joi.string()
    .valid(...ESTADOS_MESA)
    .optional(),
});
