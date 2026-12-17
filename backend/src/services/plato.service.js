"use strict";
import { In } from "typeorm";
import { getDataSource } from "../config/configDb.js";
import PlatoSchema from "../entity/Plato.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";
import IngredientePlatoSchema from "../entity/ingredientes_plato.entity.js";

function formatPlato(plato) {
  return {
    platoID: plato.platoID,
    nombre: plato.nombre,
    descripcion: plato.descripcion,
    categoria: plato.categoria,
    precio: Number(plato.precio),
    disponibilidad: Boolean(plato.disponibilidad),
    ingredientes: (plato.ingredientesPlato || []).map((rel) => ({
      ingredienteID: rel.ingredienteID,
      nombre: rel.ingrediente?.nombre || "",
      cantidadNecesaria: rel.cantidadNecesaria,
      unidad: rel.ingrediente?.unidad || "unidades",
    })),
  };
}

export async function getPlatosService(filters = {}) {
  const repo = getDataSource().getRepository(PlatoSchema);
  const where = {};
  if (filters.categoria) where.categoria = filters.categoria;
  if (filters.disponibilidad !== undefined) {
    where.disponibilidad =
      filters.disponibilidad === true || filters.disponibilidad === "true";
  }

  const platos = await repo.find({
    where,
    relations: { ingredientesPlato: { ingrediente: true } },
    order: { platoID: "ASC" },
  });

  return [platos.map(formatPlato), null];
}

export async function getPlatoByIdService(id) {
  const repo = getDataSource().getRepository(PlatoSchema);
  const plato = await repo.findOne({
    where: { platoID: id },
    relations: { ingredientesPlato: { ingrediente: true } },
  });

  if (!plato) {
    return [null, { status: 404, message: "Plato no encontrado" }];
  }

  return [formatPlato(plato), null];
}

export async function createPlatoService(data) {
  const ds = getDataSource();
  const platoRepo = ds.getRepository(PlatoSchema);
  const ingredienteRepo = ds.getRepository(IngredienteSchema);

  const nombreTrim = data.nombre.trim();
  const existing = await platoRepo
    .createQueryBuilder("p")
    .where("LOWER(p.nombre) = LOWER(:nombre)", { nombre: nombreTrim })
    .getOne();
  if (existing) {
    return [
      null,
      { status: 409, message: "Ya existe un plato con ese nombre" },
    ];
  }

  const uniqueIds = [
    ...new Set(data.ingredientes.map((item) => item.ingredienteID)),
  ];
  const foundIngredientes = await ingredienteRepo.findBy({
    ingredienteID: In(uniqueIds),
  });
  if (foundIngredientes.length !== uniqueIds.length) {
    return [
      null,
      {
        status: 400,
        message: "Uno o más ingredientes seleccionados no existen",
      },
    ];
  }

  const savedId = await ds.transaction(async (manager) => {
    const txPlatoRepo = manager.getRepository(PlatoSchema);
    const txRelRepo = manager.getRepository(IngredientePlatoSchema);

    const plato = await txPlatoRepo.save(
      txPlatoRepo.create({
        nombre: nombreTrim,
        descripcion: data.descripcion || "",
        categoria: data.categoria || "plato_principal",
        precio: data.precio,
        disponibilidad: data.disponibilidad ?? true,
      }),
    );

    const uniqueMap = new Map();
    for (const item of data.ingredientes) {
      uniqueMap.set(item.ingredienteID, item.cantidadNecesaria || 1);
    }

    const relations = Array.from(uniqueMap.entries()).map(
      ([ingredienteID, cantidadNecesaria]) =>
        txRelRepo.create({
          platoID: plato.platoID,
          ingredienteID,
          cantidadNecesaria,
        }),
    );
    await txRelRepo.save(relations);
    return plato.platoID;
  });

  return getPlatoByIdService(savedId);
}

export async function updatePlatoService(id, data) {
  const ds = getDataSource();
  const platoRepo = ds.getRepository(PlatoSchema);
  const ingredienteRepo = ds.getRepository(IngredienteSchema);

  const plato = await platoRepo.findOneBy({ platoID: id });
  if (!plato) {
    return [null, { status: 404, message: "Plato no encontrado" }];
  }

  if (data.nombre) {
    const nombreTrim = data.nombre.trim();
    const existing = await platoRepo
      .createQueryBuilder("p")
      .where("LOWER(p.nombre) = LOWER(:nombre)", { nombre: nombreTrim })
      .getOne();
    if (existing && existing.platoID !== id) {
      return [
        null,
        { status: 409, message: "Ya existe otro plato con ese nombre" },
      ];
    }
    data.nombre = nombreTrim;
  }

  if (data.ingredientes) {
    const uniqueIds = [
      ...new Set(data.ingredientes.map((item) => item.ingredienteID)),
    ];
    const foundIngredientes = await ingredienteRepo.findBy({
      ingredienteID: In(uniqueIds),
    });
    if (foundIngredientes.length !== uniqueIds.length) {
      return [
        null,
        {
          status: 400,
          message: "Uno o más ingredientes seleccionados no existen",
        },
      ];
    }
  }

  await ds.transaction(async (manager) => {
    const txPlatoRepo = manager.getRepository(PlatoSchema);
    const txRelRepo = manager.getRepository(IngredientePlatoSchema);

    const { ingredientes, ...fields } = data;
    txPlatoRepo.merge(plato, fields);
    await txPlatoRepo.save(plato);

    if (ingredientes) {
      await txRelRepo.delete({ platoID: id });
      const uniqueMap = new Map();
      for (const item of ingredientes) {
        uniqueMap.set(item.ingredienteID, item.cantidadNecesaria || 1);
      }
      const relations = Array.from(uniqueMap.entries()).map(
        ([ingredienteID, cantidadNecesaria]) =>
          txRelRepo.create({
            platoID: id,
            ingredienteID,
            cantidadNecesaria,
          }),
      );
      await txRelRepo.save(relations);
    }
  });

  return getPlatoByIdService(id);
}

export async function deletePlatoService(id) {
  const ds = getDataSource();
  const repo = ds.getRepository(PlatoSchema);
  const plato = await repo.findOneBy({ platoID: id });
  if (!plato) {
    return [null, { status: 404, message: "Plato no encontrado" }];
  }

  try {
    await repo.remove(plato);
    return [{ platoID: id }, null];
  } catch {
    return [
      null,
      {
        status: 409,
        message:
          "No se puede eliminar el plato porque tiene pedidos asociados. Puedes marcarlo como no disponible.",
      },
    ];
  }
}
