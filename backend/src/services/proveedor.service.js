"use strict";
import { getDataSource } from "../config/configDb.js";
import ProveedorSchema from "../entity/Proveedor.entity.js";

export async function getProveedoresService() {
  const repo = getDataSource().getRepository(ProveedorSchema);
  const proveedores = await repo.find({ order: { proveedorID: "ASC" } });
  return [proveedores, null];
}

export async function getProveedorByIdService(id) {
  const repo = getDataSource().getRepository(ProveedorSchema);
  const proveedor = await repo.findOneBy({ proveedorID: id });
  if (!proveedor) {
    return [null, { status: 404, message: "Proveedor no encontrado" }];
  }
  return [proveedor, null];
}

export async function createProveedorService(data) {
  const repo = getDataSource().getRepository(ProveedorSchema);
  if (data.email) {
    const existing = await repo.findOneBy({
      email: data.email.trim().toLowerCase(),
    });
    if (existing) {
      return [
        null,
        { status: 409, message: "Ya existe un proveedor con ese correo" },
      ];
    }
    data.email = data.email.trim().toLowerCase();
  } else {
    data.email = null;
  }

  const created = repo.create(data);
  const saved = await repo.save(created);
  return [saved, null];
}

export async function updateProveedorService(id, data) {
  const repo = getDataSource().getRepository(ProveedorSchema);
  const proveedor = await repo.findOneBy({ proveedorID: id });
  if (!proveedor) {
    return [null, { status: 404, message: "Proveedor no encontrado" }];
  }

  if (data.email !== undefined) {
    if (data.email) {
      const emailNorm = data.email.trim().toLowerCase();
      const existing = await repo.findOneBy({ email: emailNorm });
      if (existing && existing.proveedorID !== id) {
        return [
          null,
          { status: 409, message: "Ya existe otro proveedor con ese correo" },
        ];
      }
      data.email = emailNorm;
    } else {
      data.email = null;
    }
  }

  repo.merge(proveedor, data);
  const saved = await repo.save(proveedor);
  return [saved, null];
}

export async function deleteProveedorService(id) {
  const repo = getDataSource().getRepository(ProveedorSchema);
  const proveedor = await repo.findOneBy({ proveedorID: id });
  if (!proveedor) {
    return [null, { status: 404, message: "Proveedor no encontrado" }];
  }
  await repo.remove(proveedor);
  return [{ proveedorID: id }, null];
}
