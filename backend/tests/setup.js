"use strict";
import "reflect-metadata";
import request from "supertest";
import { createDataSource, setDataSource } from "../src/config/configDb.js";
import { seedDatabase } from "../src/config/initialSetup.js";
import { createApp } from "../src/app.js";

export async function createTestContext() {
  const ds = createDataSource({
    type: "sqljs",
    location: undefined,
    autoSave: false,
  });
  await ds.initialize();
  setDataSource(ds);
  await seedDatabase(ds);
  const app = createApp();

  return {
    ds,
    app,
    async loginAs(email, password = "Demo1234!") {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email, password });
      return res.body?.data?.token;
    },
    async close() {
      if (ds.isInitialized) {
        await ds.destroy();
      }
    },
  };
}
