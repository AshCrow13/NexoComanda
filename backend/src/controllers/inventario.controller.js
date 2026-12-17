"use strict";
import {
  createInventarioService,
  deleteInventarioService,
  getInventarioByIdService,
  getInventariosService,
  updateInventarioService,
} from "../services/inventario.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getInventarios(_req, res) {
  try {
    const [inventarios] = await getInventariosService();
    return handleSuccess(res, 200, "Inventarios obtenidos", inventarios);
  } catch (error) {
    console.error("Error en getInventarios:", error);
    return handleErrorServer(res, 500, "Error al obtener inventarios");
  }
}

export async function getInventarioById(req, res) {
  try {
    const [inventario, error] = await getInventarioByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Inventario encontrado", inventario);
  } catch (error) {
    console.error("Error en getInventarioById:", error);
    return handleErrorServer(res, 500, "Error al obtener inventario");
  }
}

export async function createInventario(req, res) {
  try {
    const [inventario, error] = await createInventarioService(
      req.body,
      req.empleado?.empleadoID,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      201,
      "Inventario creado correctamente",
      inventario,
    );
  } catch (error) {
    console.error("Error en createInventario:", error);
    return handleErrorServer(res, 500, "Error al crear inventario");
  }
}

export async function updateInventario(req, res) {
  try {
    const [inventario, error] = await updateInventarioService(
      req.params.id,
      req.body,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Inventario actualizado correctamente",
      inventario,
    );
  } catch (error) {
    console.error("Error en updateInventario:", error);
    return handleErrorServer(res, 500, "Error al actualizar inventario");
  }
}

export async function deleteInventario(req, res) {
  try {
    const [deleted, error] = await deleteInventarioService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Inventario eliminado correctamente",
      deleted,
    );
  } catch (error) {
    console.error("Error en deleteInventario:", error);
    return handleErrorServer(res, 500, "Error al eliminar inventario");
  }
}
