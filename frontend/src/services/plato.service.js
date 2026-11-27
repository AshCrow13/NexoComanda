import api, { extractErrorMessage } from "./api";

export async function getPlatos(params = {}) {
  try {
    const { data } = await api.get("/plato", { params });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener platos"));
  }
}

export async function createPlato(payload) {
  try {
    const { data } = await api.post("/plato", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear plato"));
  }
}

export async function updatePlato(id, payload) {
  try {
    const { data } = await api.put(`/plato/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar plato"));
  }
}

export async function deletePlato(id) {
  try {
    const { data } = await api.delete(`/plato/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar plato"));
  }
}
