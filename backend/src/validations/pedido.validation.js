"use strict";
import Joi from "joi";
import { ESTADOS_PEDIDO } from "../entity/Pedido.entity.js";

export const pedidoCreateValidation = Joi.object({
  mesaID: Joi.number().integer().positive().required().messages({
    "any.required": "Debes seleccionar una mesa.",
  }),
  notas: Joi.string().trim().max(500).allow("", null).optional(),
  items: Joi.array()
    .items(
      Joi.object({
        platoID: Joi.number().integer().positive().required(),
        cantidad: Joi.number().integer().min(1).max(50).required(),
      }),
    )
    .min(1)
    .required()
    .messages({
      "array.min": "El pedido debe incluir al menos un plato.",
    }),
});

export const pedidoEstadoValidation = Joi.object({
  estado: Joi.string()
    .valid(...ESTADOS_PEDIDO)
    .required(),
});

export const pedidoQueryValidation = Joi.object({
  estado: Joi.string()
    .valid(...ESTADOS_PEDIDO)
    .optional(),
  limit: Joi.number().integer().min(1).max(200).optional(),
  offset: Joi.number().integer().min(0).optional(),
});
