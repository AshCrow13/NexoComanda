"use strict";
import { In } from "typeorm";
import { getDataSource } from "../config/configDb.js";
import PedidoSchema from "../entity/Pedido.entity.js";
import PedidoDetalleSchema from "../entity/PedidoDetalle.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";

class DomainError extends Error {
  constructor(status, message, details = null) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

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
      ? {
          empleadoID: pedido.empleado.empleadoID,
          nombre: pedido.empleado.nombre,
          rol: pedido.empleado.rol,
        }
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

  const qtyByPlato = new Map();
  for (const item of data.items) {
    qtyByPlato.set(item.platoID, (qtyByPlato.get(item.platoID) || 0) + item.cantidad);
  }
  const platoIds = Array.from(qtyByPlato.keys());
  const platos = await platoRepo.find({
    where: { platoID: In(platoIds) },
    relations: { ingredientesPlato: true },
  });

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

  // Calcular consumo total de cada ingrediente según receta * cantidad pedida
  const requiredByIngrediente = new Map();
  for (const [platoID, cantidad] of qtyByPlato.entries()) {
    const plato = platoMap.get(platoID);
    for (const rel of plato.ingredientesPlato || []) {
      const needed = (rel.cantidadNecesaria || 1) * cantidad;
      requiredByIngrediente.set(
        rel.ingredienteID,
        (requiredByIngrediente.get(rel.ingredienteID) || 0) + needed
      );
    }
  }

  try {
    const { createdPedidoId, alertasStockBajo } = await ds.transaction(async (manager) => {
      const txPedidoRepo = manager.getRepository(PedidoSchema);
      const txDetalleRepo = manager.getRepository(PedidoDetalleSchema);
      const txMesaRepo = manager.getRepository(MesaSchema);
      const txIngRepo = manager.getRepository(IngredienteSchema);

      const lowStockAlerts = [];

      if (requiredByIngrediente.size > 0) {
        const ingIds = Array.from(requiredByIngrediente.keys());
        const ingredientes = await txIngRepo.findBy({ ingredienteID: In(ingIds) });
        const ingMap = new Map(ingredientes.map((ing) => [ing.ingredienteID, ing]));

        const insufficient = [];
        const toUpdate = [];

        for (const [ingID, needed] of requiredByIngrediente.entries()) {
          const ing = ingMap.get(ingID);
          if (!ing || ing.cantidad < needed) {
            insufficient.push(
              `${ing ? ing.nombre : `Ingrediente #${ingID}`}: disponible ${ing ? ing.cantidad : 0} ${ing?.unidad || "unidades"}, requerido ${needed}`
            );
          } else {
            ing.cantidad -= needed;
            toUpdate.push(ing);
            if (ing.cantidad <= ing.stockMinimo) {
              lowStockAlerts.push({
                ingredienteID: ing.ingredienteID,
                nombre: ing.nombre,
                cantidad: ing.cantidad,
                stockMinimo: ing.stockMinimo,
                unidad: ing.unidad,
              });
            }
          }
        }

        if (insufficient.length > 0) {
          throw new DomainError(
            409,
            "Stock insuficiente para preparar el pedido",
            insufficient
          );
        }

        await txIngRepo.save(toUpdate);
      }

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

      return { createdPedidoId: pedido.pedidoID, alertasStockBajo: lowStockAlerts };
    });

    const [createdPedido, fetchError] = await getPedidoByIdService(createdPedidoId);
    if (fetchError) return [null, fetchError];
    return [{ ...createdPedido, alertasStockBajo }, null];
  } catch (error) {
    if (error instanceof DomainError) {
      return [
        null,
        { status: error.status, message: error.message, details: error.details },
      ];
    }
    throw error;
  }
}

export async function updatePedidoEstadoService(id, nuevoEstado) {
  const ds = getDataSource();
  const repo = ds.getRepository(PedidoSchema);
  const pedido = await repo.findOne({
    where: { pedidoID: id },
    relations: {
      detalles: {
        plato: {
          ingredientesPlato: true,
        },
      },
    },
  });

  if (!pedido) {
    return [null, { status: 404, message: "Pedido no encontrado" }];
  }

  if (pedido.estado === "entregado" && nuevoEstado === "cancelado") {
    return [null, { status: 400, message: "No se puede cancelar un pedido que ya fue entregado" }];
  }

  if (pedido.estado === "cancelado" && nuevoEstado !== "cancelado") {
    return [null, { status: 400, message: "Un pedido cancelado no puede reactivarse" }];
  }

  let stockRepuesto = false;

  if (pedido.estado !== "cancelado" && nuevoEstado === "cancelado") {
    const restoreByIngrediente = new Map();
    for (const detalle of pedido.detalles || []) {
      for (const rel of detalle.plato?.ingredientesPlato || []) {
        const qty = (rel.cantidadNecesaria || 1) * detalle.cantidad;
        restoreByIngrediente.set(
          rel.ingredienteID,
          (restoreByIngrediente.get(rel.ingredienteID) || 0) + qty
        );
      }
    }

    await ds.transaction(async (manager) => {
      const txPedidoRepo = manager.getRepository(PedidoSchema);
      const txIngRepo = manager.getRepository(IngredienteSchema);

      if (restoreByIngrediente.size > 0) {
        const ingIds = Array.from(restoreByIngrediente.keys());
        const ingredientes = await txIngRepo.findBy({ ingredienteID: In(ingIds) });
        for (const ing of ingredientes) {
          ing.cantidad += restoreByIngrediente.get(ing.ingredienteID) || 0;
        }
        await txIngRepo.save(ingredientes);
        stockRepuesto = true;
      }

      pedido.estado = "cancelado";
      await txPedidoRepo.save(pedido);
    });
  } else {
    pedido.estado = nuevoEstado;
    await repo.save(pedido);
  }

  const [updated, fetchError] = await getPedidoByIdService(id);
  if (fetchError) return [null, fetchError];
  return [{ ...updated, stockRepuesto }, null];
}

export async function deletePedidoService(id) {
  const repo = getDataSource().getRepository(PedidoSchema);
  const pedido = await repo.findOneBy({ pedidoID: id });
  if (!pedido) {
    return [null, { status: 404, message: "Pedido no encontrado" }];
  }
  if (["pendiente", "en_preparacion", "listo"].includes(pedido.estado)) {
    return [
      null,
      {
        status: 400,
        message: "No se puede eliminar un pedido activo. Cancélalo primero para reponer el stock.",
      },
    ];
  }
  await repo.remove(pedido);
  return [{ pedidoID: id }, null];
}
