"use strict";
import { getDataSource } from "../config/configDb.js";
import MesaSchema from "../entity/Mesa.entity.js";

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
  const existing = await repo.findOneBy({ nombre: data.nombre });
  if (existing) {
    return [null, { status: 409, message: "Ya existe una mesa con ese nombre" }];
  }
  const mesa = repo.create(data);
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
    const existing = await repo.findOneBy({ nombre: data.nombre });
    if (existing && existing.mesaID !== id) {
      return [null, { status: 409, message: "Ya existe otra mesa con ese nombre" }];
    }
  }

  repo.merge(mesa, data);
  const saved = await repo.save(mesa);
  return [saved, null];
}

export async function updateMesaEstadoService(id, estado) {
  return updateMesaService(id, { estado });
}

export async function deleteMesaService(id) {
  const repo = getDataSource().getRepository(MesaSchema);
  const mesa = await repo.findOneBy({ mesaID: id });
  if (!mesa) {
    return [null, { status: 404, message: "Mesa no encontrada" }];
  }
  await repo.remove(mesa);
  return [{ mesaID: id }, null];
}
