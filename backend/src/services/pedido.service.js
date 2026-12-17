"use strict";
import { In } from "typeorm";
import { getDataSource } from "../config/configDb.js";
import PedidoSchema from "../entity/Pedido.entity.js";
import PedidoDetalleSchema from "../entity/PedidoDetalle.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";

const ALLOWED_TRANSITIONS = {
  pendiente: ["en_preparacion", "cancelado"],
  en_preparacion: ["pendiente", "listo", "cancelado"],
  listo: ["en_preparacion", "entregado", "cancelado"],
  entregado: [],
  cancelado: [],
};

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
      ? {
          mesaID: pedido.mesa.mesaID,
          nombre: pedido.mesa.nombre,
          estado: pedido.mesa.estado,
        }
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

  const findOptions = {
    where,
    relations: {
      mesa: true,
      empleado: true,
      detalles: { plato: true },
    },
    order: { pedidoID: "DESC" },
  };
  if (filters.limit !== undefined) findOptions.take = Number(filters.limit);
  if (filters.offset !== undefined) findOptions.skip = Number(filters.offset);

  const pedidos = await repo.find(findOptions);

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
    qtyByPlato.set(
      item.platoID,
      (qtyByPlato.get(item.platoID) || 0) + item.cantidad,
    );
  }
  const platoIds = Array.from(qtyByPlato.keys());
  const platos = await platoRepo.find({
    where: { platoID: In(platoIds) },
    relations: { ingredientesPlato: true },
  });

  if (platos.length !== platoIds.length) {
    return [
      null,
      { status: 400, message: "Uno o más platos seleccionados no existen" },
    ];
  }

  const unavailable = platos.find((p) => !p.disponibilidad);
  if (unavailable) {
    return [
      null,
      {
        status: 400,
        message: `El plato "${unavailable.nombre}" no está disponible actualmente`,
      },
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
        (requiredByIngrediente.get(rel.ingredienteID) || 0) + needed,
      );
    }
  }

  try {
    const { createdPedidoId, alertasStockBajo } = await ds.transaction(
      async (manager) => {
        const txPedidoRepo = manager.getRepository(PedidoSchema);
        const txDetalleRepo = manager.getRepository(PedidoDetalleSchema);
        const txMesaRepo = manager.getRepository(MesaSchema);
        const txIngRepo = manager.getRepository(IngredienteSchema);

        const lowStockAlerts = [];

        if (requiredByIngrediente.size > 0) {
          const ingIds = Array.from(requiredByIngrediente.keys()).sort(
            (a, b) => a - b,
          );
          const ingredientes =
            ds.options.type === "postgres"
              ? await txIngRepo
                  .createQueryBuilder("ing")
                  .setLock("pessimistic_write")
                  .where("ing.ingredienteID IN (:...ids)", { ids: ingIds })
                  .orderBy("ing.ingredienteID", "ASC")
                  .getMany()
              : await txIngRepo.findBy({ ingredienteID: In(ingIds) });
          const ingMap = new Map(
            ingredientes.map((ing) => [ing.ingredienteID, ing]),
          );

          const insufficient = [];

          for (const ingID of ingIds) {
            const needed = requiredByIngrediente.get(ingID);
            const ing = ingMap.get(ingID);
            if (!ing || ing.cantidad < needed) {
              insufficient.push(
                `${ing ? ing.nombre : `Ingrediente #${ingID}`}: disponible ${ing ? ing.cantidad : 0} ${ing?.unidad || "unidades"}, requerido ${needed}`,
              );
            }
          }

          if (insufficient.length > 0) {
            throw new DomainError(
              409,
              "Stock insuficiente para preparar el pedido",
              insufficient,
            );
          }

          for (const ingID of ingIds) {
            const needed = Number(requiredByIngrediente.get(ingID));
            if (!Number.isInteger(needed) || needed <= 0) {
              throw new DomainError(
                400,
                "Cantidad de ingrediente inválida para el pedido",
              );
            }
            const ing = ingMap.get(ingID);
            const updateRes = await manager
              .createQueryBuilder()
              .update(IngredienteSchema)
              .set({ cantidad: () => `cantidad - ${needed}` })
              .where("ingredienteID = :id AND cantidad >= :needed", {
                id: ingID,
                needed,
              })
              .execute();

            if (!updateRes.affected) {
              throw new DomainError(
                409,
                "Stock insuficiente para preparar el pedido",
                [`${ing.nombre}: stock modificado concurrentemente`],
              );
            }

            const remaining = ing.cantidad - needed;
            if (remaining <= ing.stockMinimo) {
              lowStockAlerts.push({
                ingredienteID: ing.ingredienteID,
                nombre: ing.nombre,
                cantidad: remaining,
                stockMinimo: ing.stockMinimo,
                unidad: ing.unidad,
              });
            }
          }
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
          }),
        );

        await txDetalleRepo.save(
          detallesPayload.map((d) =>
            txDetalleRepo.create({
              pedidoID: pedido.pedidoID,
              ...d,
            }),
          ),
        );

        await txMesaRepo.update(
          { mesaID: mesa.mesaID, estado: In(["disponible", "reservada"]) },
          { estado: "ocupada" },
        );

        return {
          createdPedidoId: pedido.pedidoID,
          alertasStockBajo: lowStockAlerts,
        };
      },
    );

    const [createdPedido, fetchError] =
      await getPedidoByIdService(createdPedidoId);
    if (fetchError) return [null, fetchError];
    return [{ ...createdPedido, alertasStockBajo }, null];
  } catch (error) {
    if (error instanceof DomainError) {
      return [
        null,
        {
          status: error.status,
          message: error.message,
          details: error.details,
        },
      ];
    }
    throw error;
  }
}

export async function updatePedidoEstadoService(id, nuevoEstado) {
  const ds = getDataSource();

  try {
    const stockRepuesto = await ds.transaction(async (manager) => {
      const txPedidoRepo = manager.getRepository(PedidoSchema);
      const pedido =
        ds.options.type === "postgres"
          ? await manager
              .createQueryBuilder(PedidoSchema, "pedido")
              .setLock("pessimistic_write")
              .where("pedido.pedidoID = :id", { id })
              .getOne()
          : await txPedidoRepo.findOneBy({ pedidoID: id });

      if (!pedido) {
        throw new DomainError(404, "Pedido no encontrado");
      }

      if (pedido.estado === "entregado" && nuevoEstado === "cancelado") {
        throw new DomainError(
          400,
          "No se puede cancelar un pedido que ya fue entregado",
        );
      }

      if (pedido.estado === "cancelado") {
        throw new DomainError(400, "Un pedido cancelado no puede reactivarse");
      }

      const allowedNext = ALLOWED_TRANSITIONS[pedido.estado] || [];
      if (!allowedNext.includes(nuevoEstado)) {
        throw new DomainError(
          400,
          `Transición de estado inválida: no se puede pasar de "${pedido.estado}" a "${nuevoEstado}".`,
        );
      }

      if (nuevoEstado === "cancelado") {
        const pedidoConDetalles = await txPedidoRepo.findOne({
          where: { pedidoID: id },
          relations: {
            detalles: {
              plato: {
                ingredientesPlato: true,
              },
            },
          },
        });

        const restoreByIngrediente = new Map();
        for (const detalle of pedidoConDetalles?.detalles || []) {
          for (const rel of detalle.plato?.ingredientesPlato || []) {
            const qty = (rel.cantidadNecesaria || 1) * detalle.cantidad;
            restoreByIngrediente.set(
              rel.ingredienteID,
              (restoreByIngrediente.get(rel.ingredienteID) || 0) + qty,
            );
          }
        }

        const cancelRes = await manager
          .createQueryBuilder()
          .update(PedidoSchema)
          .set({ estado: "cancelado" })
          .where("pedidoID = :id AND estado IN (:...cancellable)", {
            id,
            cancellable: ["pendiente", "en_preparacion", "listo"],
          })
          .execute();

        if (cancelRes.affected === 1 && restoreByIngrediente.size > 0) {
          const ingIds = Array.from(restoreByIngrediente.keys()).sort(
            (a, b) => a - b,
          );
          for (const ingID of ingIds) {
            const qty = Number(restoreByIngrediente.get(ingID));
            if (!Number.isInteger(qty) || qty <= 0) {
              throw new DomainError(
                400,
                "Cantidad de ingrediente inválida al reponer stock",
              );
            }
            await manager
              .createQueryBuilder()
              .update(IngredienteSchema)
              .set({ cantidad: () => `cantidad + ${qty}` })
              .where("ingredienteID = :id", { id: ingID })
              .execute();
          }
          return true;
        }
        return false;
      }

      pedido.estado = nuevoEstado;
      await txPedidoRepo.save(pedido);
      return false;
    });

    const [updated, fetchError] = await getPedidoByIdService(id);
    if (fetchError) return [null, fetchError];
    return [{ ...updated, stockRepuesto }, null];
  } catch (error) {
    if (error instanceof DomainError) {
      return [
        null,
        {
          status: error.status,
          message: error.message,
          details: error.details,
        },
      ];
    }
    throw error;
  }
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
        message:
          "No se puede eliminar un pedido activo. Cancélalo primero para reponer el stock.",
      },
    ];
  }
  await repo.remove(pedido);
  return [{ pedidoID: id }, null];
}
