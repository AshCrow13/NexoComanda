"use strict";
import Joi from "joi";

export const proveedorCreateValidation = Joi.object({
  nombre: Joi.string().trim().min(3).max(100).required(),
  contacto: Joi.string().trim().max(100).allow("", null).optional(),
  direccion: Joi.string().trim().min(3).max(255).required(),
  email: Joi.string().trim().email().max(120).allow("", null).optional(),
});

export const proveedorUpdateValidation = Joi.object({
  nombre: Joi.string().trim().min(3).max(100).optional(),
  contacto: Joi.string().trim().max(100).allow("", null).optional(),
  direccion: Joi.string().trim().min(3).max(255).optional(),
  email: Joi.string().trim().email().max(120).allow("", null).optional(),
}).min(1);
