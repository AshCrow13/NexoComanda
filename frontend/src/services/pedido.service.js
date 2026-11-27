import api, { extractErrorMessage } from "./api";

export async function getPedidos(params = {}) {
  try {
    const { data } = await api.get("/pedido", { params });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al obtener pedidos"));
  }
}

export async function createPedido(payload) {
  try {
    const { data } = await api.post("/pedido", payload);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al crear pedido"));
  }
}

export async function updatePedidoEstado(id, estado) {
  try {
    const { data } = await api.patch(`/pedido/${id}/estado`, { estado });
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al actualizar estado"));
  }
}

export async function deletePedido(id) {
  try {
    const { data } = await api.delete(`/pedido/${id}`);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al eliminar pedido"));
  }
}
