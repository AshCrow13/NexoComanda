"use strict";
import Joi from "joi";

const timeRegex = /^([01]\d|2[0-3]):[0-5]\d$/;

export const turnoCreateValidation = Joi.object({
  fecha: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .required()
    .messages({
      "string.pattern.base": "La fecha debe tener formato YYYY-MM-DD.",
    }),
  horaInicio: Joi.string().pattern(timeRegex).required().messages({
    "string.pattern.base": "La hora de inicio debe tener formato HH:MM.",
  }),
  horaFin: Joi.string().pattern(timeRegex).required().messages({
    "string.pattern.base": "La hora de fin debe tener formato HH:MM.",
  }),
  empleadoID: Joi.number().integer().positive().required(),
}).custom((value, helpers) => {
  if (value.horaFin <= value.horaInicio) {
    return helpers.message(
      "La hora de fin debe ser posterior a la hora de inicio.",
    );
  }
  return value;
});

export const turnoUpdateValidation = Joi.object({
  fecha: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  horaInicio: Joi.string().pattern(timeRegex).optional(),
  horaFin: Joi.string().pattern(timeRegex).optional(),
  empleadoID: Joi.number().integer().positive().optional(),
}).min(1);

export const turnoQueryValidation = Joi.object({
  fecha: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  empleadoID: Joi.number().integer().positive().optional(),
});
