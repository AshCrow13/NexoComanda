"use strict";
import Joi from "joi";

export const loginValidation = Joi.object({
  email: Joi.string().trim().email().max(120).required().messages({
    "string.email": "El correo electrónico debe tener un formato válido.",
    "string.empty": "El correo electrónico es obligatorio.",
    "any.required": "El correo electrónico es obligatorio.",
  }),
  password: Joi.string().min(6).max(64).required().messages({
    "string.min": "La contraseña debe tener al menos 6 caracteres.",
    "string.empty": "La contraseña es obligatoria.",
    "any.required": "La contraseña es obligatoria.",
  }),
});

export const updateProfileValidation = Joi.object({
  nombre: Joi.string().trim().min(2).max(100),
  contacto: Joi.string().trim().allow("", null).max(100),
  passwordActual: Joi.string().min(6).max(64),
  passwordNueva: Joi.string().min(6).max(64),
})
  .with("passwordNueva", "passwordActual")
  .min(1)
  .messages({
    "object.min": "Debes enviar al menos un campo para actualizar.",
    "object.with":
      "Debes ingresar tu contraseña actual para cambiar la contraseña.",
  });
