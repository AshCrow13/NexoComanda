"use strict";
import Joi from "joi";

export const ingredienteCreateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100).required(),
  cantidad: Joi.number().integer().min(0).required(),
  porcion: Joi.number().integer().min(1).default(1),
  unidad: Joi.string().trim().min(1).max(30).default("unidades"),
  stockMinimo: Joi.number().integer().min(0).default(5),
  inventarioID: Joi.number().integer().positive().allow(null).optional(),
});

export const ingredienteUpdateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100).optional(),
  cantidad: Joi.number().integer().min(0).optional(),
  porcion: Joi.number().integer().min(1).optional(),
  unidad: Joi.string().trim().min(1).max(30).optional(),
  stockMinimo: Joi.number().integer().min(0).optional(),
  inventarioID: Joi.number().integer().positive().allow(null).optional(),
}).min(1);

export const ingredienteQueryValidation = Joi.object({
  inventarioID: Joi.number().integer().positive().optional(),
  bajoStock: Joi.boolean().optional(),
});
