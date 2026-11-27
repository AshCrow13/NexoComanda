import api, { extractErrorMessage } from "./api";

export async function getProveedores() {
  try {
    const { data } = await api.get("/proveedor");
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener proveedores"));
  }
}

export async function createProveedor(payload) {
  try {
    const { data } = await api.post("/proveedor", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear proveedor"));
  }
}

export async function updateProveedor(id, payload) {
  try {
    const { data } = await api.put(`/proveedor/${id}`, payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar proveedor"));
  }
}

export async function deleteProveedor(id) {
  try {
    const { data } = await api.delete(`/proveedor/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar proveedor"));
  }
}
