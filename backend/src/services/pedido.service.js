"use strict";
import { In } from "typeorm";
import { getDataSource } from "../config/configDb.js";
import PedidoSchema from "../entity/Pedido.entity.js";
import PedidoDetalleSchema from "../entity/PedidoDetalle.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";

function formatPedido(pedido) {
  return {
    pedidoID: pedido.pedidoID,
    fecha: pedido.fecha,
    estado: pedido.estado,
    total: Number(pedido.total),
    notas: pedido.notas || "",
    mesaID: pedido.mesaID,
    mesa: pedido.mesa
      ? { mesaID: pedido.mesa.mesaID, nombre: pedido.mesa.nombre, estado: pedido.mesa.estado }
      : null,
    empleadoID: pedido.empleadoID,
    empleado: pedido.empleado
      ? { empleadoID: pedido.empleado.empleadoID, nombre: pedido.empleado.nombre, rol: pedido.empleado.rol }
      : null,
    detalles: (pedido.detalles || []).map((d) => ({
      detalleID: d.detalleID,
      platoID: d.platoID,
      platoNombre: d.plato?.nombre || `Plato #${d.platoID}`,
      cantidad: d.cantidad,
      precioUnitario: Number(d.precioUnitario),
      subtotal: Number(d.subtotal),
    })),
  };
}

export async function getPedidosService(filters = {}) {
  const repo = getDataSource().getRepository(PedidoSchema);
  const where = {};
  if (filters.estado) where.estado = filters.estado;

  const pedidos = await repo.find({
    where,
    relations: {
      mesa: true,
      empleado: true,
      detalles: { plato: true },
    },
    order: { pedidoID: "DESC" },
  });

  return [pedidos.map(formatPedido), null];
}

export async function getPedidoByIdService(id) {
  const repo = getDataSource().getRepository(PedidoSchema);
  const pedido = await repo.findOne({
    where: { pedidoID: id },
    relations: {
      mesa: true,
      empleado: true,
      detalles: { plato: true },
    },
  });

  if (!pedido) {
    return [null, { status: 404, message: "Pedido no encontrado" }];
  }

  return [formatPedido(pedido), null];
}

export async function createPedidoService(data, empleadoID) {
  const ds = getDataSource();
  const mesaRepo = ds.getRepository(MesaSchema);
  const platoRepo = ds.getRepository(PlatoSchema);

  const mesa = await mesaRepo.findOneBy({ mesaID: data.mesaID });
  if (!mesa) {
    return [null, { status: 404, message: "La mesa seleccionada no existe" }];
  }

  // Agrupar platos repetidos sumando cantidades
  const qtyByPlato = new Map();
  for (const item of data.items) {
    qtyByPlato.set(item.platoID, (qtyByPlato.get(item.platoID) || 0) + item.cantidad);
  }
  const platoIds = Array.from(qtyByPlato.keys());
  const platos = await platoRepo.findBy({ platoID: In(platoIds) });

  if (platos.length !== platoIds.length) {
    return [null, { status: 400, message: "Uno o más platos seleccionados no existen" }];
  }

  const unavailable = platos.find((p) => !p.disponibilidad);
  if (unavailable) {
    return [
      null,
      { status: 400, message: `El plato "${unavailable.nombre}" no está disponible actualmente` },
    ];
  }

  const platoMap = new Map(platos.map((p) => [p.platoID, p]));

  const createdPedidoId = await ds.transaction(async (manager) => {
    const txPedidoRepo = manager.getRepository(PedidoSchema);
    const txDetalleRepo = manager.getRepository(PedidoDetalleSchema);
    const txMesaRepo = manager.getRepository(MesaSchema);

    let total = 0;
    const detallesPayload = [];

    for (const [platoID, cantidad] of qtyByPlato.entries()) {
      const plato = platoMap.get(platoID);
      const precioUnitario = Number(plato.precio);
      const subtotal = Number((precioUnitario * cantidad).toFixed(2));
      total += subtotal;
      detallesPayload.push({ platoID, cantidad, precioUnitario, subtotal });
    }

    const pedido = await txPedidoRepo.save(
      txPedidoRepo.create({
        mesaID: mesa.mesaID,
        empleadoID,
        estado: "pendiente",
        notas: data.notas || null,
        total: Number(total.toFixed(2)),
      })
    );

    await txDetalleRepo.save(
      detallesPayload.map((d) =>
        txDetalleRepo.create({
          pedidoID: pedido.pedidoID,
          ...d,
        })
      )
    );

    if (mesa.estado === "disponible") {
      mesa.estado = "ocupada";
      await txMesaRepo.save(mesa);
    }

    return pedido.pedidoID;
  });

  return getPedidoByIdService(createdPedidoId);
}

export async function updatePedidoEstadoService(id, estado) {
  const ds = getDataSource();
  const repo = ds.getRepository(PedidoSchema);
  const pedido = await repo.findOneBy({ pedidoID: id });

  if (!pedido) {
    return [null, { status: 404, message: "Pedido no encontrado" }];
  }

  pedido.estado = estado;
  await repo.save(pedido);

  return getPedidoByIdService(id);
}

export async function deletePedidoService(id) {
  const repo = getDataSource().getRepository(PedidoSchema);
  const pedido = await repo.findOneBy({ pedidoID: id });
  if (!pedido) {
    return [null, { status: 404, message: "Pedido no encontrado" }];
  }
  await repo.remove(pedido);
  return [{ pedidoID: id }, null];
}
