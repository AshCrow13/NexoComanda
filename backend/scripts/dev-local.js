process.env.DB_TYPE = process.env.DB_TYPE || "sqljs";
process.env.ENABLE_DEMO_MODE = process.env.ENABLE_DEMO_MODE || "true";
await import("../src/index.js");
