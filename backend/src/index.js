"use strict";
import "reflect-metadata";
import { PORT } from "./config/configEnv.js";
import { BRAND } from "./config/brand.js";
import { connectDB } from "./config/configDb.js";
import { seedDatabase } from "./config/initialSetup.js";
import { createApp } from "./app.js";

async function startServer() {
  try {
    await connectDB();
    await seedDatabase();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`=> ${BRAND.name} API escuchando en http://localhost:${PORT}/api`);
      console.log(`=> Documentación Swagger en http://localhost:${PORT}/api/docs`);
    });
  } catch (error) {
    console.error("Error al iniciar la API:", error);
    process.exit(1);
  }
}

startServer();
