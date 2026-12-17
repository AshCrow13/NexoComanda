"use strict";
import {
  exportPedidosCsvService,
  getDashboardResumenService,
} from "../services/dashboard.service.js";
import {
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getDashboardResumen(_req, res) {
  try {
    const [resumen] = await getDashboardResumenService();
    return handleSuccess(res, 200, "Resumen operativo obtenido", resumen);
  } catch (error) {
    console.error("Error al obtener resumen:", error);
    return handleErrorServer(res, 500, "Error al obtener el resumen operativo");
  }
}

export async function exportPedidosCsv(req, res) {
  try {
    const [csv] = await exportPedidosCsvService(req.query);
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="nexocomanda-pedidos.csv"',
    );
    return res.status(200).send(csv);
  } catch (error) {
    console.error("Error al exportar CSV de pedidos:", error);
    return handleErrorServer(res, 500, "Error al exportar el reporte CSV");
  }
}
