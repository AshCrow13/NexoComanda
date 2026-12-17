"use strict";
import {
  createPedidoService,
  deletePedidoService,
  getPedidoByIdService,
  getPedidosService,
  updatePedidoEstadoService,
} from "../services/pedido.service.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

export async function getPedidos(req, res) {
  try {
    const [pedidos] = await getPedidosService(req.query);
    return handleSuccess(res, 200, "Pedidos obtenidos", pedidos);
  } catch (error) {
    console.error("Error en getPedidos:", error);
    return handleErrorServer(res, 500, "Error al obtener pedidos");
  }
}

export async function getPedidoById(req, res) {
  try {
    const [pedido, error] = await getPedidoByIdService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Pedido encontrado", pedido);
  } catch (error) {
    console.error("Error en getPedidoById:", error);
    return handleErrorServer(res, 500, "Error al obtener pedido");
  }
}

export async function createPedido(req, res) {
  try {
    const [pedido, error] = await createPedidoService(
      req.body,
      req.empleado.empleadoID,
    );
    if (error) {
      return handleErrorClient(
        res,
        error.status,
        error.message,
        error.details || {},
      );
    }
    return handleSuccess(res, 201, "Pedido creado correctamente", pedido);
  } catch (error) {
    console.error("Error en createPedido:", error);
    return handleErrorServer(res, 500, "Error al crear pedido");
  }
}

export async function updatePedidoEstado(req, res) {
  try {
    const [pedido, error] = await updatePedidoEstadoService(
      req.params.id,
      req.body.estado,
    );
    if (error) {
      return handleErrorClient(
        res,
        error.status,
        error.message,
        error.details || {},
      );
    }
    return handleSuccess(res, 200, "Estado de pedido actualizado", pedido);
  } catch (error) {
    console.error("Error en updatePedidoEstado:", error);
    return handleErrorServer(res, 500, "Error al actualizar pedido");
  }
}

export async function deletePedido(req, res) {
  try {
    const [deleted, error] = await deletePedidoService(req.params.id);
    if (error) return handleErrorClient(res, error.status, error.message);
    return handleSuccess(res, 200, "Pedido eliminado correctamente", deleted);
  } catch (error) {
    console.error("Error en deletePedido:", error);
    return handleErrorServer(res, 500, "Error al eliminar pedido");
  }
}
