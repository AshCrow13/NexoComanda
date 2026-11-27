"use strict";
import {
  createPlatoService,
  deletePlatoService,
  getPlatoByIdService,
  getPlatosService,
  updatePlatoService,
} from "../services/plato.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getPlatos(req, res) {
  try {
    const [platos] = await getPlatosService(req.query);
    return handleSuccess(res, 200, "Platos obtenidos", platos);
  } catch (error) {
    console.error("Error en getPlatos:", error);
    return handleErrorServer(res, 500, "Error al obtener platos");
  }
}

export async function getPlatoById(req, res) {
  try {
    const [plato, error] = await getPlatoByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Plato encontrado", plato);
  } catch (error) {
    console.error("Error en getPlatoById:", error);
    return handleErrorServer(res, 500, "Error al obtener plato");
  }
}

export async function createPlato(req, res) {
  try {
    const [plato, error] = await createPlatoService(req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 201, "Plato creado correctamente", plato);
  } catch (error) {
    console.error("Error en createPlato:", error);
    return handleErrorServer(res, 500, "Error al crear plato");
  }
}

export async function updatePlato(req, res) {
  try {
    const [plato, error] = await updatePlatoService(req.params.id, req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Plato actualizado correctamente", plato);
  } catch (error) {
    console.error("Error en updatePlato:", error);
    return handleErrorServer(res, 500, "Error al actualizar plato");
  }
}

export async function deletePlato(req, res) {
  try {
    const [deleted, error] = await deletePlatoService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Plato eliminado correctamente", deleted);
  } catch (error) {
    console.error("Error en deletePlato:", error);
    return handleErrorServer(res, 500, "Error al eliminar plato");
  }
}
