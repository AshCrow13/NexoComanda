"use strict";
import { afterEach, describe, expect, it, vi } from "vitest";

describe("configEnv ENABLE_DEMO_MODE", () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it("desactiva ENABLE_DEMO_MODE por defecto cuando NODE_ENV es production", async () => {
    vi.resetModules();
    process.env.NODE_ENV = "production";
    process.env.ACCESS_TOKEN_SECRET = "test-production-secret-32-characters";
    delete process.env.ENABLE_DEMO_MODE;

    const { ENABLE_DEMO_MODE } = await import("../src/config/configEnv.js");
    expect(ENABLE_DEMO_MODE).toBe(false);
  });

  it("permite activar ENABLE_DEMO_MODE explícitamente en production", async () => {
    vi.resetModules();
    process.env.NODE_ENV = "production";
    process.env.ACCESS_TOKEN_SECRET = "test-production-secret-32-characters";
    process.env.ENABLE_DEMO_MODE = "true";

    const { ENABLE_DEMO_MODE } = await import("../src/config/configEnv.js");
    expect(ENABLE_DEMO_MODE).toBe(true);
  });
});
