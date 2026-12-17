"use strict";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestContext } from "./setup.js";

describe("Módulos de Dominio (Platos, Ingredientes, Pedidos, Proveedores, Turnos, Dashboard)", () => {
  let ctx;
  let adminToken;
  let meseroToken;

  beforeAll(async () => {
    ctx = await createTestContext();
    adminToken = await ctx.loginAs("admin@nexocomanda.cl");
    meseroToken = await ctx.loginAs("mesero@nexocomanda.cl");
  });

  afterAll(async () => {
    await ctx.close();
  });

  it("GET /api/plato es público, incluye ingredientes y soporta filtro por categoría", async () => {
    const allRes = await request(ctx.app).get("/api/plato");
    expect(allRes.status).toBe(200);
    expect(allRes.body.data.length).toBeGreaterThanOrEqual(10);
    expect(allRes.body.data[0].ingredientes.length).toBeGreaterThan(0);

    const postresRes = await request(ctx.app).get(
      "/api/plato?categoria=postre",
    );
    expect(postresRes.status).toBe(200);
    expect(postresRes.body.data.every((p) => p.categoria === "postre")).toBe(
      true,
    );
  });

  it("POST y PUT /api/plato persisten relaciones de ingredientes atómicamente", async () => {
    const ingRes = await request(ctx.app)
      .get("/api/ingrediente")
      .set("Authorization", `Bearer ${adminToken}`);
    const firstIngId = ingRes.body.data[0].ingredienteID;
    const secondIngId = ingRes.body.data[1].ingredienteID;

    const createRes = await request(ctx.app)
      .post("/api/plato")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Tabla de Prueba",
        descripcion: "Plato creado en test de integración",
        categoria: "entrada",
        precio: 11500,
        disponibilidad: true,
        ingredientes: [{ ingredienteID: firstIngId, cantidadNecesaria: 2 }],
      });

    expect(createRes.status).toBe(201);
    const platoID = createRes.body.data.platoID;
    expect(createRes.body.data.ingredientes).toHaveLength(1);
    expect(createRes.body.data.precio).toBe(11500);

    const updateRes = await request(ctx.app)
      .put(`/api/plato/${platoID}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        precio: 12000,
        ingredientes: [
          { ingredienteID: firstIngId, cantidadNecesaria: 1 },
          { ingredienteID: secondIngId, cantidadNecesaria: 1 },
        ],
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.precio).toBe(12000);
    expect(updateRes.body.data.ingredientes).toHaveLength(2);
  });

  it("PUT /api/ingrediente/:id permite actualizar cantidad sin cambiar el nombre", async () => {
    const listRes = await request(ctx.app)
      .get("/api/ingrediente")
      .set("Authorization", `Bearer ${adminToken}`);
    const target = listRes.body.data[0];

    const updateRes = await request(ctx.app)
      .put(`/api/ingrediente/${target.ingredienteID}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: target.nombre,
        cantidad: target.cantidad + 10,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.cantidad).toBe(target.cantidad + 10);
  });

  it("POST /api/pedido crea pedido multi-plato con total calculado en servidor y actualiza estado", async () => {
    const [platosRes, mesasRes] = await Promise.all([
      request(ctx.app).get("/api/plato"),
      request(ctx.app)
        .get("/api/mesa")
        .set("Authorization", `Bearer ${meseroToken}`),
    ]);

    const platoA = platosRes.body.data[0];
    const platoB = platosRes.body.data[1];
    const mesaDisponible = mesasRes.body.data.find(
      (m) => m.estado === "disponible",
    );

    const createRes = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({
        mesaID: mesaDisponible.mesaID,
        notas: "Sin cebolla",
        items: [
          { platoID: platoA.platoID, cantidad: 2 },
          { platoID: platoB.platoID, cantidad: 1 },
        ],
      });

    expect(createRes.status).toBe(201);
    const expectedTotal = Number(
      (platoA.precio * 2 + platoB.precio).toFixed(2),
    );
    expect(createRes.body.data.total).toBe(expectedTotal);
    expect(createRes.body.data.detalles).toHaveLength(2);

    const patchRes = await request(ctx.app)
      .patch(`/api/pedido/${createRes.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "en_preparacion" });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.estado).toBe("en_preparacion");
  });

  it("CRUD /api/proveedor valida ID numérico por parámetro de ruta y persiste contacto", async () => {
    const createRes = await request(ctx.app)
      .post("/api/proveedor")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Panadería Artesanal",
        contacto: "+56 9 8888 7777",
        direccion: "Calle Centro 100",
        email: "contacto@panaderia.cl",
      });
    expect(createRes.status).toBe(201);
    const id = createRes.body.data.proveedorID;

    const getRes = await request(ctx.app)
      .get(`/api/proveedor/${id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.contacto).toBe("+56 9 8888 7777");

    const badIdRes = await request(ctx.app)
      .get("/api/proveedor/abc")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(badIdRes.status).toBe(400);

    const delRes = await request(ctx.app)
      .delete(`/api/proveedor/${id}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });

  it("POST /api/turno valida rango horario y GET /api/dashboard/resumen devuelve métricas", async () => {
    const empRes = await request(ctx.app)
      .get("/api/empleado")
      .set("Authorization", `Bearer ${adminToken}`);
    const empleadoID = empRes.body.data[0].empleadoID;

    const invalidShift = await request(ctx.app)
      .post("/api/turno")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        fecha: "2026-12-01",
        horaInicio: "18:00",
        horaFin: "10:00",
        empleadoID,
      });
    expect(invalidShift.status).toBe(400);

    const validShift = await request(ctx.app)
      .post("/api/turno")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        fecha: "2026-12-01",
        horaInicio: "09:00",
        horaFin: "17:00",
        empleadoID,
      });
    expect(validShift.status).toBe(201);

    const dashRes = await request(ctx.app)
      .get("/api/dashboard/resumen")
      .set("Authorization", `Bearer ${meseroToken}`);
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.totalMesas).toBeGreaterThanOrEqual(6);
    expect(
      dashRes.body.data.ingredientesBajoStock.length,
    ).toBeGreaterThanOrEqual(2);
    expect(Array.isArray(dashRes.body.data.ventasPorCategoria)).toBe(true);
    expect(Array.isArray(dashRes.body.data.topPlatos)).toBe(true);
    expect(dashRes.body.data.topPlatos.length).toBeGreaterThan(0);
    expect(dashRes.body.data.ticketPromedio).toBeGreaterThan(0);

    const exportForbidden = await request(ctx.app)
      .get("/api/dashboard/export/pedidos")
      .set("Authorization", `Bearer ${meseroToken}`);
    expect(exportForbidden.status).toBe(403);

    const exportOk = await request(ctx.app)
      .get("/api/dashboard/export/pedidos")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(exportOk.status).toBe(200);
    expect(exportOk.headers["content-type"]).toContain("text/csv");
    expect(exportOk.text).toContain(
      "PedidoID,Fecha,Mesa,Empleado,Estado,Platos,Total,Notas",
    );
  });

  it("Descuenta stock al crear pedido, hace rollback ante stock insuficiente y repone al cancelar", async () => {
    const ingCreate = await request(ctx.app)
      .post("/api/ingrediente")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Trufa Negra Test",
        cantidad: 5,
        porcion: 1,
        unidad: "porciones",
        stockMinimo: 2,
      });
    expect(ingCreate.status).toBe(201);
    const ingID = ingCreate.body.data.ingredienteID;

    const platoCreate = await request(ctx.app)
      .post("/api/plato")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Risotto Trufado Test",
        descripcion: "Plato para probar control transaccional de stock",
        categoria: "plato_principal",
        precio: 18000,
        disponibilidad: true,
        ingredientes: [{ ingredienteID: ingID, cantidadNecesaria: 2 }],
      });
    expect(platoCreate.status).toBe(201);
    const platoID = platoCreate.body.data.platoID;

    const mesasRes = await request(ctx.app)
      .get("/api/mesa")
      .set("Authorization", `Bearer ${meseroToken}`);
    const mesaID = mesasRes.body.data[0].mesaID;

    // 1) Pedido válido consume 2*2 = 4 unidades (queda 1, bajo mínimo 2)
    const orderOk = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ mesaID, items: [{ platoID, cantidad: 2 }] });
    expect(orderOk.status).toBe(201);
    expect(orderOk.body.data.alertasStockBajo).toHaveLength(1);
    expect(orderOk.body.data.alertasStockBajo[0].cantidad).toBe(1);

    const ingAfterOrder = await request(ctx.app)
      .get(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ingAfterOrder.body.data.cantidad).toBe(1);

    // 2) Pedido que excede stock (requiere 2, hay 1) -> 409 y rollback
    const orderFail = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ mesaID, items: [{ platoID, cantidad: 1 }] });
    expect(orderFail.status).toBe(409);
    expect(orderFail.body.details[0]).toContain("Trufa Negra Test");

    const ingAfterRollback = await request(ctx.app)
      .get(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ingAfterRollback.body.data.cantidad).toBe(1);

    // 3) Cancelar pedido activo repone las 4 unidades -> vuelve a 5
    const cancelRes = await request(ctx.app)
      .patch(`/api/pedido/${orderOk.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "cancelado" });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.data.stockRepuesto).toBe(true);

    const ingAfterCancel = await request(ctx.app)
      .get(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ingAfterCancel.body.data.cantidad).toBe(5);

    // 4) No permite cancelar o retroceder un pedido entregado ni saltar pendiente -> entregado
    const orderDeliver = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ mesaID, items: [{ platoID, cantidad: 1 }] });
    expect(orderDeliver.status).toBe(201);

    const invalidJump = await request(ctx.app)
      .patch(`/api/pedido/${orderDeliver.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "entregado" });
    expect(invalidJump.status).toBe(400);

    await request(ctx.app)
      .patch(`/api/pedido/${orderDeliver.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "en_preparacion" });
    await request(ctx.app)
      .patch(`/api/pedido/${orderDeliver.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "listo" });
    await request(ctx.app)
      .patch(`/api/pedido/${orderDeliver.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "entregado" });

    const cancelDelivered = await request(ctx.app)
      .patch(`/api/pedido/${orderDeliver.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "cancelado" });
    expect(cancelDelivered.status).toBe(400);

    const revertDelivered = await request(ctx.app)
      .patch(`/api/pedido/${orderDeliver.body.data.pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "pendiente" });
    expect(revertDelivered.status).toBe(400);
  });

  it("Protege borrado de pedidos activos, permite cancelar en listo, bloquea borrado de ingrediente en receta y detecta duplicados sin inventario", async () => {
    // 1) Duplicado con inventarioID null devuelve 409
    const ingBase = await request(ctx.app)
      .post("/api/ingrediente")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Azafrán Test",
        cantidad: 6,
        porcion: 1,
        unidad: "gramos",
        stockMinimo: 2,
        inventarioID: null,
      });
    expect(ingBase.status).toBe(201);
    const ingID = ingBase.body.data.ingredienteID;

    const ingDup = await request(ctx.app)
      .post("/api/ingrediente")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Azafrán Test",
        cantidad: 3,
        porcion: 1,
        unidad: "gramos",
        stockMinimo: 1,
        inventarioID: null,
      });
    expect(ingDup.status).toBe(409);

    // 2) Crear plato con receta usando ese ingrediente -> impide borrar el ingrediente (409)
    const platoRes = await request(ctx.app)
      .post("/api/plato")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Paella Azafrán Test",
        descripcion: "Plato de prueba de integridad",
        categoria: "plato_principal",
        precio: 16000,
        disponibilidad: true,
        ingredientes: [{ ingredienteID: ingID, cantidadNecesaria: 2 }],
      });
    expect(platoRes.status).toBe(201);
    const platoID = platoRes.body.data.platoID;

    const delUsedIng = await request(ctx.app)
      .delete(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delUsedIng.status).toBe(409);
    expect(delUsedIng.body.message).toContain("Paella Azafrán Test");

    // 3) Crear pedido -> pasar a listo -> bloquear DELETE activo (400) -> cancelar en listo (repone) -> DELETE (200)
    const mesasRes = await request(ctx.app)
      .get("/api/mesa")
      .set("Authorization", `Bearer ${meseroToken}`);
    const mesaID = mesasRes.body.data[0].mesaID;

    const orderRes = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ mesaID, items: [{ platoID, cantidad: 1 }] });
    expect(orderRes.status).toBe(201);
    const pedidoID = orderRes.body.data.pedidoID;

    const toPrep = await request(ctx.app)
      .patch(`/api/pedido/${pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "en_preparacion" });
    expect(toPrep.status).toBe(200);

    const toReady = await request(ctx.app)
      .patch(`/api/pedido/${pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "listo" });
    expect(toReady.status).toBe(200);

    const delActive = await request(ctx.app)
      .delete(`/api/pedido/${pedidoID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delActive.status).toBe(400);

    const cancelReady = await request(ctx.app)
      .patch(`/api/pedido/${pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "cancelado" });
    expect(cancelReady.status).toBe(200);
    expect(cancelReady.body.data.stockRepuesto).toBe(true);

    const ingRestored = await request(ctx.app)
      .get(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ingRestored.body.data.cantidad).toBe(6);

    const delCancelled = await request(ctx.app)
      .delete(`/api/pedido/${pedidoID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delCancelled.status).toBe(200);

    // 4) Quitar ingrediente del plato y verificar que ahora sí se puede eliminar
    const delPlato = await request(ctx.app)
      .delete(`/api/plato/${platoID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delPlato.status).toBe(200);

    const delFreeIng = await request(ctx.app)
      .delete(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delFreeIng.status).toBe(200);
  });

  it("Bloquea borrado de mesa con pedido activo (409) y solapamiento de turnos (409)", async () => {
    // 1) Crear mesa temporal y pedido activo -> impide borrar mesa -> cancelar pedido -> permite borrar mesa
    const mesaRes = await request(ctx.app)
      .post("/api/mesa")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Mesa Protegida Test",
        capacidad: 4,
        estado: "disponible",
      });
    expect(mesaRes.status).toBe(201);
    const mesaID = mesaRes.body.data.mesaID;

    const platosRes = await request(ctx.app).get("/api/plato");
    const platoSinRestriccion = platosRes.body.data.find(
      (p) => p.disponibilidad,
    );

    const pedRes = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({
        mesaID,
        items: [{ platoID: platoSinRestriccion.platoID, cantidad: 1 }],
      });
    expect(pedRes.status).toBe(201);
    const pedidoID = pedRes.body.data.pedidoID;

    const delMesaBlocked = await request(ctx.app)
      .delete(`/api/mesa/${mesaID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delMesaBlocked.status).toBe(409);

    await request(ctx.app)
      .patch(`/api/pedido/${pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "cancelado" });

    const delMesaOk = await request(ctx.app)
      .delete(`/api/mesa/${mesaID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(delMesaOk.status).toBe(200);

    // 2) Turno solapado -> 409; turno contiguo -> 201
    const empRes = await request(ctx.app)
      .get("/api/empleado")
      .set("Authorization", `Bearer ${adminToken}`);
    const empleadoID = empRes.body.data[0].empleadoID;

    const turno1 = await request(ctx.app)
      .post("/api/turno")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        fecha: "2026-12-15",
        horaInicio: "09:00",
        horaFin: "17:00",
        empleadoID,
      });
    expect(turno1.status).toBe(201);

    const turnoOverlap = await request(ctx.app)
      .post("/api/turno")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        fecha: "2026-12-15",
        horaInicio: "14:00",
        horaFin: "20:00",
        empleadoID,
      });
    expect(turnoOverlap.status).toBe(409);

    const turnoContiguo = await request(ctx.app)
      .post("/api/turno")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        fecha: "2026-12-15",
        horaInicio: "17:00",
        horaFin: "22:00",
        empleadoID,
      });
    expect(turnoContiguo.status).toBe(201);
  });

  it("Valida query params, empleadoID inexistente en inventario y evita doble reposición al cancelar dos veces", async () => {
    const badIngQuery = await request(ctx.app)
      .get("/api/ingrediente?inventarioID=abc")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(badIngQuery.status).toBe(400);

    const badTurnoQuery = await request(ctx.app)
      .get("/api/turno?empleadoID=abc")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(badTurnoQuery.status).toBe(400);

    const badPlatoQuery = await request(ctx.app).get(
      "/api/plato?categoria=invalida",
    );
    expect(badPlatoQuery.status).toBe(400);

    const badMesaQuery = await request(ctx.app)
      .get("/api/mesa?estado=invalido")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(badMesaQuery.status).toBe(400);

    const badEmpQuery = await request(ctx.app)
      .get("/api/empleado?rol=invalido")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(badEmpQuery.status).toBe(400);

    const badInvEmp = await request(ctx.app)
      .post("/api/inventario")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Bodega Inválida",
        fecha: "2026-12-15",
        empleadoID: 999999,
      });
    expect(badInvEmp.status).toBe(400);

    const ingRes = await request(ctx.app)
      .post("/api/ingrediente")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Caviar Doble Cancel Test",
        cantidad: 10,
        porcion: 1,
        unidad: "porciones",
        stockMinimo: 2,
      });
    expect(ingRes.status).toBe(201);
    const ingID = ingRes.body.data.ingredienteID;

    const platoRes = await request(ctx.app)
      .post("/api/plato")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Bocado Caviar Test",
        descripcion: "Prueba doble cancelación",
        categoria: "entrada",
        precio: 15000,
        disponibilidad: true,
        ingredientes: [{ ingredienteID: ingID, cantidadNecesaria: 3 }],
      });
    expect(platoRes.status).toBe(201);
    const platoID = platoRes.body.data.platoID;

    const mesasRes = await request(ctx.app)
      .get("/api/mesa")
      .set("Authorization", `Bearer ${meseroToken}`);
    const mesaID = mesasRes.body.data[0].mesaID;

    const pedRes = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ mesaID, items: [{ platoID, cantidad: 1 }] });
    expect(pedRes.status).toBe(201);
    const pedidoID = pedRes.body.data.pedidoID;

    const cancel1 = await request(ctx.app)
      .patch(`/api/pedido/${pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "cancelado" });
    expect(cancel1.status).toBe(200);
    expect(cancel1.body.data.stockRepuesto).toBe(true);

    const cancel2 = await request(ctx.app)
      .patch(`/api/pedido/${pedidoID}/estado`)
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({ estado: "cancelado" });
    expect(cancel2.status).toBe(400);

    const ingAfter = await request(ctx.app)
      .get(`/api/ingrediente/${ingID}`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(ingAfter.body.data.cantidad).toBe(10);
  });

  it("Pasa mesa reservada a ocupada al crear pedido, bloquea degradar último admin y valida unicidad case-insensitive", async () => {
    // 1) Mesa reservada -> ocupada al crear pedido
    const mesaRes = await request(ctx.app)
      .post("/api/mesa")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "Mesa Reservada Test",
        capacidad: 4,
        estado: "reservada",
      });
    expect(mesaRes.status).toBe(201);
    const mesaID = mesaRes.body.data.mesaID;

    const dupMesa = await request(ctx.app)
      .post("/api/mesa")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        nombre: "mesa reservada test",
        capacidad: 4,
        estado: "disponible",
      });
    expect(dupMesa.status).toBe(409);

    const platosRes = await request(ctx.app).get("/api/plato");
    const platoDisponible = platosRes.body.data.find((p) => p.disponibilidad);

    const pedRes = await request(ctx.app)
      .post("/api/pedido")
      .set("Authorization", `Bearer ${meseroToken}`)
      .send({
        mesaID,
        items: [{ platoID: platoDisponible.platoID, cantidad: 1 }],
      });
    expect(pedRes.status).toBe(201);

    const mesaUpdated = await request(ctx.app)
      .get(`/api/mesa/${mesaID}`)
      .set("Authorization", `Bearer ${meseroToken}`);
    expect(mesaUpdated.status).toBe(200);
    expect(mesaUpdated.body.data.estado).toBe("ocupada");

    // 2) No permite degradar al único Administrador del sistema
    const empsRes = await request(ctx.app)
      .get("/api/empleado?rol=Administrador")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(empsRes.status).toBe(200);
    expect(empsRes.body.data).toHaveLength(1);
    const adminID = empsRes.body.data[0].empleadoID;

    const downgradeRes = await request(ctx.app)
      .put(`/api/empleado/${adminID}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ rol: "Mesero" });
    expect(downgradeRes.status).toBe(400);
  });
});
