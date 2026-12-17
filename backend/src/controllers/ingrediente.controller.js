"use strict";
import {
  createIngredienteService,
  deleteIngredienteService,
  getIngredienteByIdService,
  getIngredientesService,
  updateIngredienteService,
} from "../services/ingrediente.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getIngredientes(req, res) {
  try {
    const [ingredientes] = await getIngredientesService(req.query);
    return handleSuccess(res, 200, "Ingredientes obtenidos", ingredientes);
  } catch (error) {
    console.error("Error en getIngredientes:", error);
    return handleErrorServer(res, 500, "Error al obtener ingredientes");
  }
}

export async function getIngredienteById(req, res) {
  try {
    const [ingrediente, error] = await getIngredienteByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Ingrediente encontrado", ingrediente);
  } catch (error) {
    console.error("Error en getIngredienteById:", error);
    return handleErrorServer(res, 500, "Error al obtener ingrediente");
  }
}

export async function createIngrediente(req, res) {
  try {
    const [ingrediente, error] = await createIngredienteService(req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      201,
      "Ingrediente creado correctamente",
      ingrediente,
    );
  } catch (error) {
    console.error("Error en createIngrediente:", error);
    return handleErrorServer(res, 500, "Error al crear ingrediente");
  }
}

export async function updateIngrediente(req, res) {
  try {
    const [ingrediente, error] = await updateIngredienteService(
      req.params.id,
      req.body,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Ingrediente actualizado correctamente",
      ingrediente,
    );
  } catch (error) {
    console.error("Error en updateIngrediente:", error);
    return handleErrorServer(res, 500, "Error al actualizar ingrediente");
  }
}

export async function deleteIngrediente(req, res) {
  try {
    const [deleted, error] = await deleteIngredienteService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Ingrediente eliminado correctamente",
      deleted,
    );
  } catch (error) {
    console.error("Error en deleteIngrediente:", error);
    return handleErrorServer(res, 500, "Error al eliminar ingrediente");
  }
}
