"use strict";
import Joi from "joi";
import { handleErrorClient } from "../handlers/responseHandlers.js";

export const idParamSchema = Joi.object({
  id: Joi.number().integer().positive().required().messages({
    "number.base": "El identificador debe ser numérico.",
    "number.integer": "El identificador debe ser un entero.",
    "number.positive": "El identificador debe ser positivo.",
    "any.required": "El identificador es obligatorio.",
  }),
});

/**
 * Middleware de validación Joi para body, params o query.
 * @param {import("joi").Schema} schema
 * @param {"body" | "params" | "query"} [property="body"]
 */
export function validate(schema, property = "body") {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[property], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const details = error.details.map((detail) => detail.message);
      return handleErrorClient(res, 400, "Error de validación", details);
    }

    req[property] = value;
    return next();
  };
}
