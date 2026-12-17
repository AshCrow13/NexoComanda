"use strict";
import { getDataSource } from "../config/configDb.js";
import EmpleadoSchema from "../entity/Empleado.entity.js";
import { verifyAccessToken } from "../helpers/jwt.helper.js";
import { handleErrorClient } from "../handlers/responseHandlers.js";

function extractToken(req) {
  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.jwt || null;
}

export async function authenticateJwt(req, res, next) {
  try {
    const token = extractToken(req);
    if (!token) {
      return handleErrorClient(
        res,
        401,
        "No tienes permiso para acceder a este recurso",
        { info: "Token ausente" },
      );
    }

    const payload = await verifyAccessToken(token);
    const empleadoRepo = getDataSource().getRepository(EmpleadoSchema);
    const empleado = await empleadoRepo.findOne({
      where: { empleadoID: payload.empleadoID },
    });

    if (!empleado) {
      return handleErrorClient(
        res,
        401,
        "No tienes permiso para acceder a este recurso",
        { info: "Usuario no encontrado" },
      );
    }

    req.empleado = empleado;
    return next();
  } catch {
    return handleErrorClient(
      res,
      401,
      "No tienes permiso para acceder a este recurso",
      { info: "Token inválido o expirado" },
    );
  }
}
