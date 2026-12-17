"use strict";
import { In } from "typeorm";
import { getDataSource } from "../config/configDb.js";
import MesaSchema from "../entity/Mesa.entity.js";
import PedidoSchema from "../entity/Pedido.entity.js";

export async function getMesasService(filters = {}) {
  const repo = getDataSource().getRepository(MesaSchema);
  const where = {};
  if (filters.estado) where.estado = filters.estado;
  const mesas = await repo.find({ where, order: { mesaID: "ASC" } });
  return [mesas, null];
}

export async function getMesaByIdService(id) {
  const repo = getDataSource().getRepository(MesaSchema);
  const mesa = await repo.findOneBy({ mesaID: id });
  if (!mesa) {
    return [null, { status: 404, message: "Mesa no encontrada" }];
  }
  return [mesa, null];
}

export async function createMesaService(data) {
  const repo = getDataSource().getRepository(MesaSchema);
  const nombreTrim = data.nombre.trim();
  const existing = await repo
    .createQueryBuilder("m")
    .where("LOWER(m.nombre) = LOWER(:nombre)", { nombre: nombreTrim })
    .getOne();
  if (existing) {
    return [
      null,
      { status: 409, message: "Ya existe una mesa con ese nombre" },
    ];
  }
  const mesa = repo.create({ ...data, nombre: nombreTrim });
  const saved = await repo.save(mesa);
  return [saved, null];
}

export async function updateMesaService(id, data) {
  const repo = getDataSource().getRepository(MesaSchema);
  const mesa = await repo.findOneBy({ mesaID: id });
  if (!mesa) {
    return [null, { status: 404, message: "Mesa no encontrada" }];
  }

  if (data.nombre) {
    const nombreTrim = data.nombre.trim();
    const existing = await repo
      .createQueryBuilder("m")
      .where("LOWER(m.nombre) = LOWER(:nombre)", { nombre: nombreTrim })
      .getOne();
    if (existing && existing.mesaID !== id) {
      return [
        null,
        { status: 409, message: "Ya existe otra mesa con ese nombre" },
      ];
    }
    data.nombre = nombreTrim;
  }

  repo.merge(mesa, data);
  const saved = await repo.save(mesa);
  return [saved, null];
}

export async function updateMesaEstadoService(id, estado) {
  return updateMesaService(id, { estado });
}

export async function deleteMesaService(id) {
  const ds = getDataSource();
  const repo = ds.getRepository(MesaSchema);
  const mesa = await repo.findOneBy({ mesaID: id });
  if (!mesa) {
    return [null, { status: 404, message: "Mesa no encontrada" }];
  }

  const activeCount = await ds.getRepository(PedidoSchema).count({
    where: {
      mesaID: id,
      estado: In(["pendiente", "en_preparacion", "listo"]),
    },
  });
  if (activeCount > 0) {
    return [
      null,
      {
        status: 409,
        message: `No se puede eliminar "${mesa.nombre}" porque tiene ${activeCount} pedido(s) activo(s). Entrega o cancela los pedidos primero.`,
      },
    ];
  }

  await repo.remove(mesa);
  return [{ mesaID: id }, null];
}
