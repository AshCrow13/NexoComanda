"use strict";
import Joi from "joi";
import { CATEGORIAS_PLATO } from "../entity/Plato.entity.js";

const ingredienteItemSchema = Joi.object({
  ingredienteID: Joi.number().integer().positive().required(),
  cantidadNecesaria: Joi.number().integer().min(1).default(1),
});

export const platoCreateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100).required(),
  descripcion: Joi.string().trim().max(500).allow("", null).optional(),
  categoria: Joi.string()
    .valid(...CATEGORIAS_PLATO)
    .default("plato_principal"),
  precio: Joi.number().positive().required(),
  disponibilidad: Joi.boolean().default(true),
  ingredientes: Joi.array()
    .items(ingredienteItemSchema)
    .min(1)
    .required()
    .messages({
      "array.min": "Debes seleccionar al menos un ingrediente.",
      "any.required": "Los ingredientes del plato son obligatorios.",
    }),
});

export const platoUpdateValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100).optional(),
  descripcion: Joi.string().trim().max(500).allow("", null).optional(),
  categoria: Joi.string()
    .valid(...CATEGORIAS_PLATO)
    .optional(),
  precio: Joi.number().positive().optional(),
  disponibilidad: Joi.boolean().optional(),
  ingredientes: Joi.array().items(ingredienteItemSchema).min(1).optional(),
}).min(1);

export const platoQueryValidation = Joi.object({
  categoria: Joi.string()
    .valid(...CATEGORIAS_PLATO)
    .optional(),
  disponibilidad: Joi.boolean().optional(),
});
