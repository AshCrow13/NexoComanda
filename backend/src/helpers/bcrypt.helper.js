"use strict";
import bcrypt from "bcryptjs";

export async function encryptPassword(password) {
  try {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  } catch {
    throw new Error("Error al encriptar la contraseña");
  }
}

export async function comparePassword(password, receivedPassword) {
  try {
    return await bcrypt.compare(password, receivedPassword);
  } catch {
    throw new Error("Error al comparar las contraseñas");
  }
}
