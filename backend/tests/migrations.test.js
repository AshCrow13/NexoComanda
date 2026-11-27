"use strict";
import "reflect-metadata";
import { describe, expect, it } from "vitest";
import { createDataSource } from "../src/config/configDb.js";
import { seedDatabase } from "../src/config/initialSetup.js";

const EXPECTED_TABLES = [
  "empleado",
  "proveedor",
  "mesa",
  "turno",
  "inventario",
  "ingrediente",
  "plato",
  "plato_ingrediente",
  "pedido",
  "pedido_detalle",
];

describe("Migraciones Reales de TypeORM", () => {
  it("aplica up(), permite seedear datos, revierte con down() y re-aplica limpiamente", async () => {
    const ds = createDataSource({
      type: "sqljs",
      location: undefined,
      autoSave: false,
      synchronize: false,
      migrationsRun: false,
    });

    await ds.initialize();
    const queryRunner = ds.createQueryRunner();

    try {
      // 1) Pendientes antes de correr migraciones
      expect(await ds.showMigrations()).toBe(true);

      // 2) Aplicar migración inicial
      const applied = await ds.runMigrations();
      expect(applied.length).toBe(1);
      expect(applied[0].name).toBe("InitialSchema1732700000000");
      expect(await ds.showMigrations()).toBe(false);

      for (const tableName of EXPECTED_TABLES) {
        expect(await queryRunner.hasTable(tableName)).toBe(true);
      }

      // 3) Verificar que el seed funciona sobre el esquema creado por la migración
      await seedDatabase(ds);
      const countResult = await ds.query("SELECT COUNT(*) as total FROM plato");
      expect(Number(countResult[0].total)).toBe(10);

      // 4) Revertir migración (down)
      await ds.undoLastMigration();
      for (const tableName of EXPECTED_TABLES) {
        expect(await queryRunner.hasTable(tableName)).toBe(false);
      }

      // 5) Re-aplicar migración
      const reapplied = await ds.runMigrations();
      expect(reapplied.length).toBe(1);
      expect(await queryRunner.hasTable("pedido_detalle")).toBe(true);
    } finally {
      await queryRunner.release();
      if (ds.isInitialized) {
        await ds.destroy();
      }
    }
  });
});
