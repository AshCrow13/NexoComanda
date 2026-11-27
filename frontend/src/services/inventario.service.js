import api, { extractErrorMessage } from "./api";

export async function getInventarios() {
  try {
    const { data } = await api.get("/inventario");
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener inventarios"));
  }
}

export async function createInventario(payload) {
  try {
    const { data } = await api.post("/inventario", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear inventario"));
  }
}

export async function updateInventario(id, payload) {
  try {
    const { data } = await api.put(`/inventario/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar inventario"));
  }
}

export async function deleteInventario(id) {
  try {
    const { data } = await api.delete(`/inventario/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar inventario"));
  }
}
