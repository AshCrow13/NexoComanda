"use strict";
import { handleErrorClient } from "../handlers/responseHandlers.js";

/**
 * Middleware RBAC que exige que el empleado autenticado posea alguno de los roles permitidos.
 * @param {...string} roles
 */
export function requireRoles(...roles) {
  return (req, res, next) => {
    if (!req.empleado) {
      return handleErrorClient(res, 401, "Autenticación requerida");
    }

    if (!roles.includes(req.empleado.rol)) {
      return handleErrorClient(
        res,
        403,
        "Acceso denegado",
        `Se requiere uno de los roles: ${roles.join(", ")}.`,
      );
    }

    return next();
  };
}
