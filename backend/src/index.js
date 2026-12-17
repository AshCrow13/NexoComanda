"use strict";
import "reflect-metadata";
import { ENABLE_DEMO_MODE, PORT } from "./config/configEnv.js";
import { BRAND } from "./config/brand.js";
import { connectDB, getDataSource } from "./config/configDb.js";
import { seedDatabase } from "./config/initialSetup.js";
import { createApp } from "./app.js";

async function startServer() {
  try {
    await connectDB();
    if (ENABLE_DEMO_MODE) {
      await seedDatabase();
    } else {
      console.log(
        "=> Modo demo desactivado (ENABLE_DEMO_MODE=false): se omite seed inicial.",
      );
    }
    const app = createApp();
    const server = app.listen(PORT, () => {
      console.log(
        `=> ${BRAND.name} API escuchando en http://localhost:${PORT}/api`,
      );
      console.log(
        `=> Documentación Swagger en http://localhost:${PORT}/api/docs`,
      );
    });

    let shuttingDown = false;
    const shutdown = (signal) => {
      if (shuttingDown) return;
      shuttingDown = true;
      console.log(`=> Recibida señal ${signal}, cerrando servidor...`);

      const forceTimer = setTimeout(() => {
        console.error("Tiempo de espera agotado al cerrar, forzando salida.");
        process.exit(1);
      }, 10000);
      forceTimer.unref();

      server.close(async (err) => {
        try {
          const ds = getDataSource();
          if (ds?.isInitialized) {
            await ds.destroy();
          }
          clearTimeout(forceTimer);
          process.exit(err ? 1 : 0);
        } catch (closeErr) {
          console.error("Error al cerrar la base de datos:", closeErr);
          process.exit(1);
        }
      });
    };

    process.on("SIGTERM", () => shutdown("SIGTERM"));
    process.on("SIGINT", () => shutdown("SIGINT"));
  } catch (error) {
    console.error("Error al iniciar la API:", error);
    process.exit(1);
  }
}

startServer();
