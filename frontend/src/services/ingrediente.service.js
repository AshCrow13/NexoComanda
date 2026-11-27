import api, { extractErrorMessage } from "./api";

export async function getIngredientes(params = {}) {
  try {
    const { data } = await api.get("/ingrediente", { params });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener ingredientes"));
  }
}

export async function createIngrediente(payload) {
  try {
    const { data } = await api.post("/ingrediente", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear ingrediente"));
  }
}

export async function updateIngrediente(id, payload) {
  try {
    const { data } = await api.put(`/ingrediente/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar ingrediente"));
  }
}

export async function deleteIngrediente(id) {
  try {
    const { data } = await api.delete(`/ingrediente/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar ingrediente"));
  }
}
