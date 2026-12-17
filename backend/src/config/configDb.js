"use strict";
import { DataSource } from "typeorm";
import {
  DB_HOST,
  DB_NAME,
  DB_PASSWORD,
  DB_PORT,
  DB_TYPE,
  DB_USERNAME,
  NODE_ENV,
  SQLJS_PATH,
} from "./configEnv.js";
import entities from "../entity/index.js";
import migrations from "../migrations/index.js";

/**
 * Construye una instancia DataSource de TypeORM compatible con PostgreSQL o sql.js.
 * @param {object} [overrides]
 * @returns {DataSource}
 */
export function createDataSource(overrides = {}) {
  const dbType = overrides.type || DB_TYPE;

  if (dbType === "sqljs") {
    const location = overrides.location ?? (SQLJS_PATH || undefined);
    return new DataSource({
      type: "sqljs",
      location,
      autoSave: Boolean(location),
      entities,
      migrations,
      migrationsTableName: "typeorm_migrations",
      synchronize: overrides.synchronize ?? false,
      migrationsRun: overrides.migrationsRun ?? true,
      logging: false,
      ...overrides,
    });
  }

  return new DataSource({
    type: "postgres",
    host: overrides.host || DB_HOST,
    port: overrides.port || DB_PORT,
    username: overrides.username || DB_USERNAME,
    password: overrides.password || DB_PASSWORD,
    database: overrides.database || DB_NAME,
    entities,
    migrations,
    migrationsTableName: "typeorm_migrations",
    synchronize: overrides.synchronize ?? false,
    migrationsRun: overrides.migrationsRun ?? true,
    logging: false,
    ...overrides,
  });
}

export let AppDataSource = createDataSource();

export function setDataSource(ds) {
  AppDataSource = ds;
}

export function getDataSource() {
  return AppDataSource;
}

export async function connectDB(overrides = {}) {
  try {
    if (Object.keys(overrides).length > 0 || !AppDataSource) {
      AppDataSource = createDataSource(overrides);
    }
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    console.log(
      `=> Conexión exitosa a la base de datos (${AppDataSource.options.type})`,
    );
    return AppDataSource;
  } catch (error) {
    console.error("Error al conectar con la base de datos:", error);
    if (NODE_ENV !== "test") {
      process.exit(1);
    }
    throw error;
  }
}
