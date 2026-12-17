"use strict";
import {
  createMesaService,
  deleteMesaService,
  getMesaByIdService,
  getMesasService,
  updateMesaEstadoService,
  updateMesaService,
} from "../services/mesa.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getMesas(req, res) {
  try {
    const [mesas] = await getMesasService(req.query);
    return handleSuccess(res, 200, "Mesas obtenidas", mesas);
  } catch (error) {
    console.error("Error en getMesas:", error);
    return handleErrorServer(res, 500, "Error al obtener mesas");
  }
}

export async function getMesaById(req, res) {
  try {
    const [mesa, error] = await getMesaByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Mesa encontrada", mesa);
  } catch (error) {
    console.error("Error en getMesaById:", error);
    return handleErrorServer(res, 500, "Error al obtener mesa");
  }
}

export async function createMesa(req, res) {
  try {
    const [mesa, error] = await createMesaService(req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 201, "Mesa creada correctamente", mesa);
  } catch (error) {
    console.error("Error en createMesa:", error);
    return handleErrorServer(res, 500, "Error al crear mesa");
  }
}

export async function updateMesa(req, res) {
  try {
    const [mesa, error] = await updateMesaService(req.params.id, req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Mesa actualizada correctamente", mesa);
  } catch (error) {
    console.error("Error en updateMesa:", error);
    return handleErrorServer(res, 500, "Error al actualizar mesa");
  }
}

export async function updateMesaEstado(req, res) {
  try {
    const [mesa, error] = await updateMesaEstadoService(
      req.params.id,
      req.body.estado,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Estado de mesa actualizado", mesa);
  } catch (error) {
    console.error("Error en updateMesaEstado:", error);
    return handleErrorServer(res, 500, "Error al actualizar estado de mesa");
  }
}

export async function deleteMesa(req, res) {
  try {
    const [deleted, error] = await deleteMesaService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Mesa eliminada correctamente", deleted);
  } catch (error) {
    console.error("Error en deleteMesa:", error);
    return handleErrorServer(res, 500, "Error al eliminar mesa");
  }
}
