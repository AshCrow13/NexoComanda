import api, { extractErrorMessage } from "./api";

export async function getEmpleadosDirectorio() {
  try {
    const { data } = await api.get("/empleado/directorio");
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener directorio de empleados"));
  }
}

export async function getEmpleados(params = {}) {
  try {
    const { data } = await api.get("/empleado", { params });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener empleados"));
  }
}

export async function createEmpleado(payload) {
  try {
    const { data } = await api.post("/empleado", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear empleado"));
  }
}

export async function updateEmpleado(id, payload) {
  try {
    const { data } = await api.put(`/empleado/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar empleado"));
  }
}

export async function deleteEmpleado(id) {
  try {
    const { data } = await api.delete(`/empleado/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar empleado"));
  }
}
