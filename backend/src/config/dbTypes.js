"use strict";
import { DB_TYPE } from "./configEnv.js";

/**
 * Devuelve el tipo de columna de fecha/hora compatible con el motor de BD activo.
 * @param {string} [dbType]
 * @returns {"datetime" | "timestamp"}
 */
export function getTimestampType(dbType = DB_TYPE) {
  return dbType === "sqljs" ? "datetime" : "timestamp";
}
