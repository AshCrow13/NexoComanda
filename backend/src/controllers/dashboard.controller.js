"use strict";
import { getDashboardResumenService } from "../services/dashboard.service.js";
import { handleErrorServer, handleSuccess } from "../handlers/responseHandlers.js";

export async function getDashboardResumen(_req, res) {
  try {
    const [resumen] = await getDashboardResumenService();
    return handleSuccess(res, 200, "Resumen operativo obtenido", resumen);
  } catch (error) {
    console.error("Error al obtener resumen:", error);
    return handleErrorServer(res, 500, "Error al obtener el resumen operativo");
  }
}
