"use strict";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "./setup.js";

describe("Autenticación, Salud y RBAC", () => {
  let ctx;

  beforeAll(async () => {
    ctx = await createTestContext();
  });

  afterAll(async () => {
    await ctx.close();
  });

  it("GET /api/health responde 200", async () => {
    const res = await request(ctx.app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("Success");
    expect(res.body.data.service).toBe("NexoComanda");
  });

  it("POST /api/auth/login autentica con credenciales demo y no expone password", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "admin@nexocomanda.cl", password: "Demo1234!" });

    expect(res.status).toBe(200);
    expect(res.body.data.token).toBeTruthy();
    expect(res.body.data.user.email).toBe("admin@nexocomanda.cl");
    expect(res.body.data.user.rol).toBe("Administrador");
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers["set-cookie"]?.[0]).toContain("jwt=");
  });

  it("POST /api/auth/login rechaza contraseña incorrecta con 401", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "admin@nexocomanda.cl", password: "WrongPassword" });

    expect(res.status).toBe(401);
  });

  it("GET /api/auth/me funciona con Bearer token y rechaza peticiones sin auth", async () => {
    const unauth = await request(ctx.app).get("/api/auth/me");
    expect(unauth.status).toBe(401);

    const token = await ctx.loginAs("chef@nexocomanda.cl");
    const authRes = await request(ctx.app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    expect(authRes.status).toBe(200);
    expect(authRes.body.data.user.rol).toBe("Chef");
  });

  it("RBAC: /api/empleado rechaza 401 sin token, 403 a Mesero y 200 a Administrador sin passwords", async () => {
    const unauth = await request(ctx.app).get("/api/empleado");
    expect(unauth.status).toBe(401);

    const meseroToken = await ctx.loginAs("mesero@nexocomanda.cl");
    const forbidden = await request(ctx.app)
      .get("/api/empleado")
      .set("Authorization", `Bearer ${meseroToken}`);
    expect(forbidden.status).toBe(403);

    const adminToken = await ctx.loginAs("admin@nexocomanda.cl");
    const ok = await request(ctx.app)
      .get("/api/empleado")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ok.status).toBe(200);
    expect(Array.isArray(ok.body.data)).toBe(true);
    expect(ok.body.data.length).toBeGreaterThanOrEqual(4);
    for (const emp of ok.body.data) {
      expect(emp.password).toBeUndefined();
    }
  });

  it("RBAC: /api/empleado/directorio permite JefeCocina (sin emails/passwords) y rechaza Mesero", async () => {
    const meseroToken = await ctx.loginAs("mesero@nexocomanda.cl");
    const forbidden = await request(ctx.app)
      .get("/api/empleado/directorio")
      .set("Authorization", `Bearer ${meseroToken}`);
    expect(forbidden.status).toBe(403);

    const jefeToken = await ctx.loginAs("jefe@nexocomanda.cl");
    const ok = await request(ctx.app)
      .get("/api/empleado/directorio")
      .set("Authorization", `Bearer ${jefeToken}`);
    expect(ok.status).toBe(200);
    expect(ok.body.data.length).toBeGreaterThanOrEqual(4);
    for (const emp of ok.body.data) {
      expect(emp.nombre).toBeTruthy();
      expect(emp.rol).toBeTruthy();
      expect(emp.email).toBeUndefined();
      expect(emp.password).toBeUndefined();
    }
  });

  it("POST /api/auth/logout limpia la cookie jwt", async () => {
    const res = await request(ctx.app).post("/api/auth/logout");
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]?.[0]).toContain("jwt=;");
  });

  it("PATCH /api/auth/me actualiza perfil propio y valida contraseña actual al cambiar clave", async () => {
    const meseroToken = await ctx.loginAs("mesero@nexocomanda.cl");

    const updateContact = await request(ctx.app)
      .patch("/api/auth/me")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ contacto: "+56 9 1111 2222" });

    expect(updateContact.status).toBe(200);
    expect(updateContact.body.data.user.contacto).toBe("+56 9 1111 2222");
    expect(updateContact.body.data.user.password).toBeUndefined();

    const badPass = await request(ctx.app)
      .patch("/api/auth/me")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ passwordActual: "Incorrecta1!", passwordNueva: "NuevaClave1!" });
    expect(badPass.status).toBe(400);

    const okPass = await request(ctx.app)
      .patch("/api/auth/me")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ passwordActual: "Demo1234!", passwordNueva: "NuevaClave1!" });
    expect(okPass.status).toBe(200);

    const loginNew = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "mesero@nexocomanda.cl", password: "NuevaClave1!" });
    expect(loginNew.status).toBe(200);

    // Restaurar contraseña demo
    const restore = await request(ctx.app)
      .patch("/api/auth/me")
      .set("Authorization", `Bearer ${loginNew.body.data.token}`)
      .send({ passwordActual: "NuevaClave1!", passwordNueva: "Demo1234!" });
    expect(restore.status).toBe(200);
  });

  it("CORS permite peticiones same-origin (ej. localhost:3000) y rechaza orígenes externos con 403", async () => {
    const sameOriginRes = await request(ctx.app)
      .post("/api/auth/login")
      .set("Host", "localhost:3000")
      .set("Origin", "http://localhost:3000")
      .send({ email: "admin@nexocomanda.cl", password: "Demo1234!" });
    expect(sameOriginRes.status).toBe(200);

    const evilOriginRes = await request(ctx.app)
      .post("/api/auth/login")
      .set("Host", "localhost:3000")
      .set("Origin", "https://evil.example.com")
      .send({ email: "admin@nexocomanda.cl", password: "Demo1234!" });
    expect(evilOriginRes.status).toBe(403);
  });

  it("POST /api/auth/login recorta espacios en el correo electrónico", async () => {
    const res = await request(ctx.app)
      .post("/api/auth/login")
      .send({ email: "  admin@nexocomanda.cl  ", password: "Demo1234!" });
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("admin@nexocomanda.cl");
  });
});
