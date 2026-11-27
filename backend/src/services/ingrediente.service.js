"use strict";
import { IsNull } from "typeorm";
import { getDataSource } from "../config/configDb.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";
import InventarioSchema from "../entity/Inventario.entity.js";
import IngredientePlatoSchema from "../entity/ingredientes_plato.entity.js";

function formatIngrediente(ing) {
  return {
    ingredienteID: ing.ingredienteID,
    nombre: ing.nombre,
    cantidad: ing.cantidad,
    porcion: ing.porcion,
    unidad: ing.unidad,
    stockMinimo: ing.stockMinimo,
    bajoStock: ing.cantidad <= ing.stockMinimo,
    inventarioID: ing.inventarioID,
    inventario: ing.inventario
      ? { inventarioID: ing.inventario.inventarioID, nombre: ing.inventario.nombre }
      : null,
  };
}

export async function getIngredientesService(filters = {}) {
  const repo = getDataSource().getRepository(IngredienteSchema);
  const where = {};
  if (filters.inventarioID) where.inventarioID = Number(filters.inventarioID);

  const ingredientes = await repo.find({
    where,
    relations: { inventario: true },
    order: { ingredienteID: "ASC" },
  });

  let formatted = ingredientes.map(formatIngrediente);
  if (filters.bajoStock === "true" || filters.bajoStock === true) {
    formatted = formatted.filter((ing) => ing.bajoStock);
  }

  return [formatted, null];
}

export async function getIngredienteByIdService(id) {
  const repo = getDataSource().getRepository(IngredienteSchema);
  const ingrediente = await repo.findOne({
    where: { ingredienteID: id },
    relations: { inventario: true },
  });
  if (!ingrediente) {
    return [null, { status: 404, message: "Ingrediente no encontrado" }];
  }
  return [formatIngrediente(ingrediente), null];
}

export async function createIngredienteService(data) {
  const ds = getDataSource();
  const repo = ds.getRepository(IngredienteSchema);

  if (data.inventarioID) {
    const inv = await ds
      .getRepository(InventarioSchema)
      .findOneBy({ inventarioID: data.inventarioID });
    if (!inv) {
      return [null, { status: 400, message: "El inventario especificado no existe" }];
    }
  }

  const existing = await repo.findOneBy({
    nombre: data.nombre,
    inventarioID: data.inventarioID ? data.inventarioID : IsNull(),
  });
  if (existing) {
    return [
      null,
      { status: 409, message: "Ya existe un ingrediente con ese nombre en este inventario" },
    ];
  }

  const created = repo.create(data);
  const saved = await repo.save(created);
  return getIngredienteByIdService(saved.ingredienteID);
}

export async function updateIngredienteService(id, data) {
  const ds = getDataSource();
  const repo = ds.getRepository(IngredienteSchema);
  const ingrediente = await repo.findOneBy({ ingredienteID: id });

  if (!ingrediente) {
    return [null, { status: 404, message: "Ingrediente no encontrado" }];
  }

  if (data.inventarioID) {
    const inv = await ds
      .getRepository(InventarioSchema)
      .findOneBy({ inventarioID: data.inventarioID });
    if (!inv) {
      return [null, { status: 400, message: "El inventario especificado no existe" }];
    }
  }

  const nextNombre = data.nombre ?? ingrediente.nombre;
  const nextInventarioID =
    data.inventarioID !== undefined ? data.inventarioID : ingrediente.inventarioID;

  const duplicate = await repo.findOneBy({
    nombre: nextNombre,
    inventarioID: nextInventarioID ? nextInventarioID : IsNull(),
  });
  if (duplicate && duplicate.ingredienteID !== id) {
    return [
      null,
      { status: 409, message: "Ya existe otro ingrediente con ese nombre en este inventario" },
    ];
  }

  repo.merge(ingrediente, data);
  await repo.save(ingrediente);
  return getIngredienteByIdService(id);
}

export async function deleteIngredienteService(id) {
  const ds = getDataSource();
  const repo = ds.getRepository(IngredienteSchema);
  const ingrediente = await repo.findOneBy({ ingredienteID: id });
  if (!ingrediente) {
    return [null, { status: 404, message: "Ingrediente no encontrado" }];
  }

  const usages = await ds.getRepository(IngredientePlatoSchema).find({
    where: { ingredienteID: id },
    relations: { plato: true },
  });
  if (usages.length > 0) {
    const nombresPlatos = usages
      .map((u) => u.plato?.nombre || `Plato #${u.platoID}`)
      .join(", ");
    return [
      null,
      {
        status: 409,
        message: `No se puede eliminar "${ingrediente.nombre}" porque se usa en ${usages.length} plato(s): ${nombresPlatos}. Retíralo primero de sus recetas.`,
      },
    ];
  }

  await repo.remove(ingrediente);
  return [{ ingredienteID: id }, null];
}
