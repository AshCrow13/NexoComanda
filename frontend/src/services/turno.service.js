import api, { extractErrorMessage } from "./api";

export async function getTurnos(params = {}) {
  try {
    const { data } = await api.get("/turno", { params });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener turnos"));
  }
}

export async function createTurno(payload) {
  try {
    const { data } = await api.post("/turno", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear turno"));
  }
}

export async function updateTurno(id, payload) {
  try {
    const { data } = await api.put(`/turno/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar turno"));
  }
}

export async function deleteTurno(id) {
  try {
    const { data } = await api.delete(`/turno/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar turno"));
  }
}
