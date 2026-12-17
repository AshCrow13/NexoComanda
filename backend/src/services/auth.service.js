"use strict";
import { getDataSource } from "../config/configDb.js";
import { comparePassword, encryptPassword } from "../helpers/bcrypt.helper.js";
import { signAccessToken } from "../helpers/jwt.helper.js";
import EmpleadoSchema from "../entity/Empleado.entity.js";

/**
 * Autentica un empleado por email y contraseña y genera su token JWT.
 * @param {{ email: string, password: string }} credentials
 */
export async function loginService({ email, password }) {
  const empleadoRepo = getDataSource().getRepository(EmpleadoSchema);

  const empleadoFound = await empleadoRepo
    .createQueryBuilder("empleado")
    .addSelect("empleado.password")
    .where("LOWER(empleado.email) = LOWER(:email)", { email: email.trim() })
    .getOne();

  if (!empleadoFound) {
    return [null, { status: 401, message: "Credenciales inválidas" }];
  }

  const isMatch = await comparePassword(password, empleadoFound.password);
  if (!isMatch) {
    return [null, { status: 401, message: "Credenciales inválidas" }];
  }

  const user = {
    empleadoID: empleadoFound.empleadoID,
    nombre: empleadoFound.nombre,
    email: empleadoFound.email,
    rol: empleadoFound.rol,
    contacto: empleadoFound.contacto,
  };

  const token = await signAccessToken({
    empleadoID: user.empleadoID,
    email: user.email,
    rol: user.rol,
    nombre: user.nombre,
  });

  return [{ token, user }, null];
}

export async function updateMeService(empleadoID, data) {
  const empleadoRepo = getDataSource().getRepository(EmpleadoSchema);
  const empleado = await empleadoRepo
    .createQueryBuilder("empleado")
    .addSelect("empleado.password")
    .where("empleado.empleadoID = :id", { id: empleadoID })
    .getOne();

  if (!empleado) {
    return [null, { status: 404, message: "Empleado no encontrado" }];
  }

  if (data.passwordNueva) {
    const isMatch = await comparePassword(
      data.passwordActual,
      empleado.password,
    );
    if (!isMatch) {
      return [
        null,
        { status: 400, message: "La contraseña actual es incorrecta" },
      ];
    }
    empleado.password = await encryptPassword(data.passwordNueva);
  }

  if (data.nombre !== undefined) {
    empleado.nombre = data.nombre.trim();
  }
  if (data.contacto !== undefined) {
    empleado.contacto = data.contacto?.trim() || null;
  }

  const saved = await empleadoRepo.save(empleado);
  return [
    {
      empleadoID: saved.empleadoID,
      nombre: saved.nombre,
      email: saved.email,
      rol: saved.rol,
      contacto: saved.contacto,
    },
    null,
  ];
}
