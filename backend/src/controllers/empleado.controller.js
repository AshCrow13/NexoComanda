"use strict";
import {
  createEmpleadoService,
  deleteEmpleadoService,
  getEmpleadoByIdService,
  getEmpleadosDirectorioService,
  getEmpleadosService,
  updateEmpleadoService,
} from "../services/empleado.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getEmpleadosDirectorio(_req, res) {
  try {
    const [empleados] = await getEmpleadosDirectorioService();
    return handleSuccess(
      res,
      200,
      "Directorio de empleados obtenido",
      empleados,
    );
  } catch (error) {
    console.error("Error en getEmpleadosDirectorio:", error);
    return handleErrorServer(
      res,
      500,
      "Error al obtener directorio de empleados",
    );
  }
}

export async function getEmpleados(req, res) {
  try {
    const [empleados] = await getEmpleadosService(req.query);
    return handleSuccess(res, 200, "Empleados obtenidos", empleados);
  } catch (error) {
    console.error("Error en getEmpleados:", error);
    return handleErrorServer(res, 500, "Error al obtener empleados");
  }
}

export async function getEmpleadoById(req, res) {
  try {
    const [empleado, error] = await getEmpleadoByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Empleado encontrado", empleado);
  } catch (error) {
    console.error("Error en getEmpleadoById:", error);
    return handleErrorServer(res, 500, "Error al obtener empleado");
  }
}

export async function createEmpleado(req, res) {
  try {
    const [empleado, error] = await createEmpleadoService(req.body);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 201, "Empleado creado correctamente", empleado);
  } catch (error) {
    console.error("Error en createEmpleado:", error);
    return handleErrorServer(res, 500, "Error al crear empleado");
  }
}

export async function updateEmpleado(req, res) {
  try {
    const [empleado, error] = await updateEmpleadoService(
      req.params.id,
      req.body,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(
      res,
      200,
      "Empleado actualizado correctamente",
      empleado,
    );
  } catch (error) {
    console.error("Error en updateEmpleado:", error);
    return handleErrorServer(res, 500, "Error al actualizar empleado");
  }
}

export async function deleteEmpleado(req, res) {
  try {
    const [deleted, error] = await deleteEmpleadoService(
      req.params.id,
      req.empleado?.empleadoID,
    );
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Empleado eliminado correctamente", deleted);
  } catch (error) {
    console.error("Error en deleteEmpleado:", error);
    return handleErrorServer(res, 500, "Error al eliminar empleado");
  }
}
