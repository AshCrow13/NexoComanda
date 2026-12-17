"use strict";
import { getDataSource } from "../config/configDb.js";
import EmpleadoSchema, { ROLES } from "../entity/Empleado.entity.js";
import { encryptPassword } from "../helpers/bcrypt.helper.js";

function sanitizeEmpleado(empleado) {
  if (!empleado) return null;
  const { password: _password, ...safe } = empleado;
  return safe;
}

export async function getEmpleadosDirectorioService() {
  const repo = getDataSource().getRepository(EmpleadoSchema);
  const empleados = await repo.find({
    select: { empleadoID: true, nombre: true, rol: true },
    order: { nombre: "ASC" },
  });
  return [empleados, null];
}

export async function getEmpleadosService(filters = {}) {
  const repo = getDataSource().getRepository(EmpleadoSchema);
  const where = {};
  if (filters.rol) where.rol = filters.rol;

  const empleados = await repo.find({
    where,
    order: { empleadoID: "ASC" },
  });
  return [empleados.map(sanitizeEmpleado), null];
}

export async function getEmpleadoByIdService(id) {
  const repo = getDataSource().getRepository(EmpleadoSchema);
  const empleado = await repo.findOneBy({ empleadoID: id });
  if (!empleado) {
    return [null, { status: 404, message: "Empleado no encontrado" }];
  }
  return [sanitizeEmpleado(empleado), null];
}

export async function createEmpleadoService(data) {
  const repo = getDataSource().getRepository(EmpleadoSchema);
  const emailNormalized = data.email.trim().toLowerCase();

  const existing = await repo.findOneBy({ email: emailNormalized });
  if (existing) {
    return [
      null,
      { status: 409, message: "Ya existe un empleado con ese correo" },
    ];
  }

  const hashedPassword = await encryptPassword(data.password);
  const created = repo.create({
    nombre: data.nombre,
    contacto: data.contacto || null,
    rol: data.rol || "Mesero",
    email: emailNormalized,
    password: hashedPassword,
  });

  const saved = await repo.save(created);
  return [sanitizeEmpleado(saved), null];
}

export async function updateEmpleadoService(id, data) {
  const repo = getDataSource().getRepository(EmpleadoSchema);
  const empleado = await repo.findOneBy({ empleadoID: id });
  if (!empleado) {
    return [null, { status: 404, message: "Empleado no encontrado" }];
  }

  if (
    empleado.rol === ROLES.ADMINISTRADOR &&
    data.rol &&
    data.rol !== ROLES.ADMINISTRADOR
  ) {
    const adminCount = await repo.count({
      where: { rol: ROLES.ADMINISTRADOR },
    });
    if (adminCount <= 1) {
      return [
        null,
        {
          status: 400,
          message:
            "No puedes cambiar el rol del último administrador del sistema",
        },
      ];
    }
  }

  if (data.email) {
    const emailNormalized = data.email.trim().toLowerCase();
    const existing = await repo.findOneBy({ email: emailNormalized });
    if (existing && existing.empleadoID !== id) {
      return [
        null,
        { status: 409, message: "Ya existe otro empleado con ese correo" },
      ];
    }
    data.email = emailNormalized;
  }

  if (data.password && data.password.trim() !== "") {
    data.password = await encryptPassword(data.password);
  } else {
    delete data.password;
  }

  repo.merge(empleado, data);
  const saved = await repo.save(empleado);
  return [sanitizeEmpleado(saved), null];
}

export async function deleteEmpleadoService(id, currentEmpleadoID) {
  if (id === currentEmpleadoID) {
    return [
      null,
      { status: 400, message: "No puedes eliminar tu propia cuenta activa" },
    ];
  }

  const repo = getDataSource().getRepository(EmpleadoSchema);
  const empleado = await repo.findOneBy({ empleadoID: id });
  if (!empleado) {
    return [null, { status: 404, message: "Empleado no encontrado" }];
  }

  await repo.remove(empleado);
  return [{ empleadoID: id }, null];
}
