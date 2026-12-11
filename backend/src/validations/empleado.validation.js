"use strict";
import Joi from "joi";
import { ROL_VALUES } from "../entity/Empleado.entity.js";

export const empleadoCreateValidation = Joi.object({
  nombre: Joi.string().trim().min(3).max(100).required().messages({
    "string.min": "El nombre debe tener al menos 3 caracteres.",
    "string.max": "El nombre no puede superar los 100 caracteres.",
    "any.required": "El nombre es obligatorio.",
  }),
  contacto: Joi.string().trim().max(100).allow("", null).optional(),
  email: Joi.string().trim().email().max(120).required().messages({
    "string.email": "El correo electrónico no es válido.",
    "any.required": "El correo electrónico es obligatorio.",
  }),
  password: Joi.string().min(6).max(64).required().messages({
    "string.min": "La contraseña debe tener al menos 6 caracteres.",
    "any.required": "La contraseña es obligatoria.",
  }),
  rol: Joi.string()
    .valid(...ROL_VALUES)
    .default("Mesero")
    .messages({
      "any.only": `El rol debe ser uno de: ${ROL_VALUES.join(", ")}.`,
    }),
});

export const empleadoUpdateValidation = Joi.object({
  nombre: Joi.string().trim().min(3).max(100).optional(),
  contacto: Joi.string().trim().max(100).allow("", null).optional(),
  email: Joi.string().trim().email().max(120).optional(),
  password: Joi.string().min(6).max(64).allow("").optional(),
  rol: Joi.string()
    .valid(...ROL_VALUES)
    .optional(),
})
  .min(1)
  .messages({
    "object.min": "Debes enviar al menos un campo para actualizar.",
  });

export const empleadoQueryValidation = Joi.object({
  rol: Joi.string()
    .valid(...ROL_VALUES)
    .optional(),
});
