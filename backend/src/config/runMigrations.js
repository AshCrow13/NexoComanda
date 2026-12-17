"use strict";
import "reflect-metadata";
import { createDataSource } from "./configDb.js";

const action = process.argv[2] || "status";

async function main() {
  const ds = createDataSource({ synchronize: false, migrationsRun: false });
  await ds.initialize();

  try {
    if (action === "up") {
      const applied = await ds.runMigrations();
      console.log(
        applied.length > 0
          ? `Migraciones aplicadas: ${applied.map((m) => m.name).join(", ")}`
          : "No hay migraciones pendientes.",
      );
    } else if (action === "down") {
      await ds.undoLastMigration();
      console.log("Última migración revertida correctamente.");
    } else if (action === "status") {
      const hasPending = await ds.showMigrations();
      console.log(
        hasPending
          ? "Existen migraciones pendientes por aplicar."
          : "Todas las migraciones están al día.",
      );
    } else {
      console.error(`Acción desconocida: ${action}. Usa: up | down | status`);
      process.exitCode = 1;
    }
  } finally {
    if (ds.isInitialized) {
      await ds.destroy();
    }
  }
}

main().catch((err) => {
  console.error("Error ejecutando migraciones:", err);
  process.exit(1);
});
