"use strict";
import { fileURLToPath } from "url";
import path from "path";
import dotenv from "dotenv";

const _filename = fileURLToPath(import.meta.url);
const _dirname = path.dirname(_filename);

const envFilePath = path.resolve(_dirname, "../../.env");
dotenv.config({ path: envFilePath });

export const NODE_ENV = process.env.NODE_ENV || "development";
export const PORT = Number(process.env.PORT) || 3000;
export const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:5173";
export const COOKIE_SECURE =
  process.env.COOKIE_SECURE !== undefined
    ? process.env.COOKIE_SECURE === "true"
    : NODE_ENV === "production";

export const DB_TYPE = process.env.DB_TYPE || "postgres";
export const DB_HOST = process.env.DB_HOST || "localhost";
export const DB_PORT = Number(process.env.DB_PORT) || 5432;
export const DB_USERNAME = process.env.DB_USERNAME || "postgres";
export const DB_PASSWORD = process.env.DB_PASSWORD || "postgres";
export const DB_NAME = process.env.DB_NAME || "nexocomanda";
export const SQLJS_PATH = process.env.SQLJS_PATH || "";
export const SERVE_FRONTEND = process.env.SERVE_FRONTEND === "true";
export const FRONTEND_DIST_DIR =
  process.env.FRONTEND_DIST_DIR ||
  path.resolve(_dirname, "../../../frontend/dist");
export const RENDER_EXTERNAL_URL = process.env.RENDER_EXTERNAL_URL || "";
export const ENABLE_DEMO_MODE =
  process.env.ENABLE_DEMO_MODE !== undefined
    ? process.env.ENABLE_DEMO_MODE === "true"
    : NODE_ENV !== "production";

let jwtSecret = process.env.ACCESS_TOKEN_SECRET;
if (!jwtSecret) {
  if (NODE_ENV === "production") {
    throw new Error(
      "ACCESS_TOKEN_SECRET es obligatorio en entorno de producción",
    );
  }
  if (NODE_ENV !== "test") {
    console.warn(
      "[configEnv] Usando secreto JWT de desarrollo por defecto. Configura ACCESS_TOKEN_SECRET en .env.",
    );
  }
  jwtSecret = "nexocomanda-dev-secret-change-in-production";
}

export const ACCESS_TOKEN_SECRET = jwtSecret;
