"use strict";
import { getDataSource } from "../config/configDb.js";
import { comparePassword } from "../helpers/bcrypt.helper.js";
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
