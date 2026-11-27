import api, { extractErrorMessage } from "./api";

export async function getMesas(params = {}) {
  try {
    const { data } = await api.get("/mesa", { params });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener mesas"));
  }
}

export async function createMesa(payload) {
  try {
    const { data } = await api.post("/mesa", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear mesa"));
  }
}

export async function updateMesa(id, payload) {
  try {
    const { data } = await api.put(`/mesa/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar mesa"));
  }
}

export async function updateMesaEstado(id, estado) {
  try {
    const { data } = await api.patch(`/mesa/${id}/estado`, { estado });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar estado de mesa"));
  }
}

export async function deleteMesa(id) {
  try {
    const { data } = await api.delete(`/mesa/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar mesa"));
  }
}
