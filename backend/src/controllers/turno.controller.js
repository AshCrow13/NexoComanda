"use strict";
import {
  createTurnoService,
  deleteTurnoService,
  getTurnoByIdService,
  getTurnosService,
  updateTurnoService,
} from "../services/turno.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getTurnos(req, res) {
  try {
    const [turnos] = await getTurnosService(req.query);
    return handleSuccess(res, 200, "Turnos obtenidos", turnos);
  } catch (error) {
    console.error("Error en getTurnos:", error);
    return handleErrorServer(res, 500, "Error al obtener turnos");
  }
}

export async function getTurnoById(req, res) {
  try {
    const [turno, error] = await getTurnoByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Turno encontrado", turno);
  } catch (error) {
    console.error("Error en getTurnoById:", error);
    return handleErrorServer(res, 500, "Error al obtener turno");
  }
}

export async function createTurno(req, res) {
  try {
    const [turno, error] = await createTurnoService(req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 201, "Turno creado correctamente", turno);
  } catch (error) {
    console.error("Error en createTurno:", error);
    return handleErrorServer(res, 500, "Error al crear turno");
  }
}

export async function updateTurno(req, res) {
  try {
    const [turno, error] = await updateTurnoService(req.params.id, req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Turno actualizado correctamente", turno);
  } catch (error) {
    console.error("Error en updateTurno:", error);
    return handleErrorServer(res, 500, "Error al actualizar turno");
  }
}

export async function deleteTurno(req, res) {
  try {
    const [deleted, error] = await deleteTurnoService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Turno eliminado correctamente", deleted);
  } catch (error) {
    console.error("Error en deleteTurno:", error);
    return handleErrorServer(res, 500, "Error al eliminar turno");
  }
}
