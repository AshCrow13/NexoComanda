"use strict";
import { getDataSource } from "../config/configDb.js";
import InventarioSchema from "../entity/Inventario.entity.js";
import ProveedorSchema from "../entity/Proveedor.entity.js";
import EmpleadoSchema from "../entity/Empleado.entity.js";

function formatInventario(inv) {
  return {
    inventarioID: inv.inventarioID,
    nombre: inv.nombre,
    fecha: inv.fecha,
    estado: inv.estado,
    proveedorID: inv.proveedorID,
    proveedor: inv.proveedor
      ? { proveedorID: inv.proveedor.proveedorID, nombre: inv.proveedor.nombre }
      : null,
    empleadoID: inv.empleadoID,
    empleado: inv.empleado
      ? { empleadoID: inv.empleado.empleadoID, nombre: inv.empleado.nombre }
      : null,
    ingredientes: (inv.ingredientes || []).map((ing) => ({
      ingredienteID: ing.ingredienteID,
      nombre: ing.nombre,
      cantidad: ing.cantidad,
      unidad: ing.unidad,
      stockMinimo: ing.stockMinimo,
    })),
  };
}

export async function getInventariosService() {
  const repo = getDataSource().getRepository(InventarioSchema);
  const inventarios = await repo.find({
    relations: { proveedor: true, empleado: true, ingredientes: true },
    order: { inventarioID: "ASC" },
  });
  return [inventarios.map(formatInventario), null];
}

export async function getInventarioByIdService(id) {
  const repo = getDataSource().getRepository(InventarioSchema);
  const inventario = await repo.findOne({
    where: { inventarioID: id },
    relations: { proveedor: true, empleado: true, ingredientes: true },
  });
  if (!inventario) {
    return [null, { status: 404, message: "Inventario no encontrado" }];
  }
  return [formatInventario(inventario), null];
}

export async function createInventarioService(data, currentEmpleadoID) {
  const ds = getDataSource();
  const repo = ds.getRepository(InventarioSchema);

  if (data.proveedorID) {
    const prov = await ds
      .getRepository(ProveedorSchema)
      .findOneBy({ proveedorID: data.proveedorID });
    if (!prov) {
      return [
        null,
        { status: 400, message: "El proveedor especificado no existe" },
      ];
    }
  }

  if (data.empleadoID) {
    const emp = await ds
      .getRepository(EmpleadoSchema)
      .findOneBy({ empleadoID: data.empleadoID });
    if (!emp) {
      return [
        null,
        { status: 400, message: "El empleado especificado no existe" },
      ];
    }
  }

  const created = repo.create({
    ...data,
    empleadoID: data.empleadoID ?? currentEmpleadoID ?? null,
  });
  const saved = await repo.save(created);
  return getInventarioByIdService(saved.inventarioID);
}

export async function updateInventarioService(id, data) {
  const ds = getDataSource();
  const repo = ds.getRepository(InventarioSchema);
  const inventario = await repo.findOneBy({ inventarioID: id });
  if (!inventario) {
    return [null, { status: 404, message: "Inventario no encontrado" }];
  }

  if (data.proveedorID) {
    const prov = await ds
      .getRepository(ProveedorSchema)
      .findOneBy({ proveedorID: data.proveedorID });
    if (!prov) {
      return [
        null,
        { status: 400, message: "El proveedor especificado no existe" },
      ];
    }
  }

  if (data.empleadoID) {
    const emp = await ds
      .getRepository(EmpleadoSchema)
      .findOneBy({ empleadoID: data.empleadoID });
    if (!emp) {
      return [
        null,
        { status: 400, message: "El empleado especificado no existe" },
      ];
    }
  }

  repo.merge(inventario, data);
  await repo.save(inventario);
  return getInventarioByIdService(id);
}

export async function deleteInventarioService(id) {
  const repo = getDataSource().getRepository(InventarioSchema);
  const inventario = await repo.findOneBy({ inventarioID: id });
  if (!inventario) {
    return [null, { status: 404, message: "Inventario no encontrado" }];
  }
  await repo.remove(inventario);
  return [{ inventarioID: id }, null];
}
