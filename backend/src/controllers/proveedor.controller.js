"use strict";
import {
  createProveedorService,
  deleteProveedorService,
  getProveedorByIdService,
  getProveedoresService,
  updateProveedorService,
} from "../services/proveedor.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getProveedores(_req, res) {
  try {
    const [proveedores] = await getProveedoresService();
    return handleSuccess(res, 200, "Proveedores obtenidos", proveedores);
  } catch (error) {
    console.error("Error en getProveedores:", error);
    return handleErrorServer(res, 500, "Error al obtener proveedores");
  }
}

export async function getProveedorById(req, res) {
  try {
    const [proveedor, error] = await getProveedorByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Proveedor encontrado", proveedor);
  } catch (error) {
    console.error("Error en getProveedorById:", error);
    return handleErrorServer(res, 500, "Error al obtener proveedor");
  }
}

export async function createProveedor(req, res) {
  try {
    const [proveedor, error] = await createProveedorService(req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 201, "Proveedor creado correctamente", proveedor);
  } catch (error) {
    console.error("Error en createProveedor:", error);
    return handleErrorServer(res, 500, "Error al crear proveedor");
  }
}

export async function updateProveedor(req, res) {
  try {
    const [proveedor, error] = await updateProveedorService(
      req.params.id,
      req.body,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Proveedor actualizado correctamente",
      proveedor,
    );
  } catch (error) {
    console.error("Error en updateProveedor:", error);
    return handleErrorServer(res, 500, "Error al actualizar proveedor");
  }
}

export async function deleteProveedor(req, res) {
  try {
    const [deleted, error] = await deleteProveedorService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Proveedor eliminado correctamente",
      deleted,
    );
  } catch (error) {
    console.error("Error en deleteProveedor:", error);
    return handleErrorServer(res, 500, "Error al eliminar proveedor");
  }
}
