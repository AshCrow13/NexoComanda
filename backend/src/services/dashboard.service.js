"use strict";
import { getDataSource } from "../config/configDb.js";
import { getLocalDateString } from "../helpers/date.helper.js";
import PedidoSchema, { ESTADOS_PEDIDO } from "../entity/Pedido.entity.js";
import PedidoDetalleSchema from "../entity/PedidoDetalle.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";
import TurnoSchema from "../entity/Turno.entity.js";

function escapeCsvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function getDashboardResumenService() {
  const ds = getDataSource();
  const today = getLocalDateString();

  const [
    pedidoStats,
    catStats,
    topPlatosRaw,
    mesaStats,
    platoStats,
    ingredientesBajoStockEntities,
    turnosHoy,
  ] = await Promise.all([
    ds
      .getRepository(PedidoSchema)
      .createQueryBuilder("p")
      .select("p.estado", "estado")
      .addSelect("COUNT(p.pedidoID)", "count")
      .addSelect("COALESCE(SUM(p.total), 0)", "sumTotal")
      .groupBy("p.estado")
      .getRawMany(),
    ds
      .getRepository(PedidoDetalleSchema)
      .createQueryBuilder("det")
      .innerJoin("det.pedido", "p")
      .leftJoin("det.plato", "plato")
      .where("p.estado != :cancelado", { cancelado: "cancelado" })
      .select("COALESCE(plato.categoria, 'otros')", "categoria")
      .addSelect("COALESCE(SUM(det.subtotal), 0)", "totalVentas")
      .addSelect("COALESCE(SUM(det.cantidad), 0)", "unidades")
      .groupBy("plato.categoria")
      .orderBy("totalVentas", "DESC")
      .getRawMany(),
    ds
      .getRepository(PedidoDetalleSchema)
      .createQueryBuilder("det")
      .innerJoin("det.pedido", "p")
      .leftJoin("det.plato", "plato")
      .where("p.estado != :cancelado", { cancelado: "cancelado" })
      .select("det.platoID", "platoID")
      .addSelect("plato.nombre", "nombre")
      .addSelect("COALESCE(plato.categoria, 'otros')", "categoria")
      .addSelect("COALESCE(SUM(det.cantidad), 0)", "unidades")
      .addSelect("COALESCE(SUM(det.subtotal), 0)", "totalVentas")
      .groupBy("det.platoID")
      .addGroupBy("plato.nombre")
      .addGroupBy("plato.categoria")
      .orderBy("unidades", "DESC")
      .addOrderBy("totalVentas", "DESC")
      .limit(5)
      .getRawMany(),
    ds
      .getRepository(MesaSchema)
      .createQueryBuilder("m")
      .select("m.estado", "estado")
      .addSelect("COUNT(m.mesaID)", "count")
      .groupBy("m.estado")
      .getRawMany(),
    ds
      .getRepository(PlatoSchema)
      .createQueryBuilder("pl")
      .select("pl.disponibilidad", "disponibilidad")
      .addSelect("COUNT(pl.platoID)", "count")
      .groupBy("pl.disponibilidad")
      .getRawMany(),
    ds
      .getRepository(IngredienteSchema)
      .createQueryBuilder("ing")
      .leftJoinAndSelect("ing.inventario", "inv")
      .where("ing.cantidad <= ing.stockMinimo")
      .orderBy("ing.cantidad", "ASC")
      .getMany(),
    ds
      .getRepository(TurnoSchema)
      .find({ where: { fecha: today }, relations: { empleado: true } }),
  ]);

  const pedidosPorEstado = Object.fromEntries(
    ESTADOS_PEDIDO.map((e) => [e, 0]),
  );
  let totalPedidos = 0;
  let ventasTotales = 0;
  let pedidosValidos = 0;

  for (const row of pedidoStats) {
    const count = Number(row.count || 0);
    const sumTotal = Number(row.sumTotal || 0);
    pedidosPorEstado[row.estado] = count;
    totalPedidos += count;
    if (row.estado !== "cancelado") {
      ventasTotales += sumTotal;
      pedidosValidos += count;
    }
  }

  const pedidosActivos =
    (pedidosPorEstado.pendiente || 0) +
    (pedidosPorEstado.en_preparacion || 0) +
    (pedidosPorEstado.listo || 0);

  const ventasPorCategoria = catStats.map((row) => ({
    categoria: row.categoria || "otros",
    total: Number(Number(row.totalVentas || 0).toFixed(2)),
    unidades: Number(row.unidades || 0),
  }));

  const topPlatos = topPlatosRaw.map((row) => ({
    platoID: Number(row.platoID),
    nombre: row.nombre || `Plato #${row.platoID}`,
    categoria: row.categoria || "otros",
    unidades: Number(row.unidades || 0),
    total: Number(Number(row.totalVentas || 0).toFixed(2)),
  }));

  const ticketPromedio =
    pedidosValidos > 0
      ? Number((ventasTotales / pedidosValidos).toFixed(2))
      : 0;

  let mesasDisponibles = 0;
  let mesasOcupadas = 0;
  let totalMesas = 0;
  for (const row of mesaStats) {
    const count = Number(row.count || 0);
    totalMesas += count;
    if (row.estado === "disponible") mesasDisponibles = count;
    if (row.estado === "ocupada") mesasOcupadas = count;
  }

  let platosDisponibles = 0;
  let totalPlatos = 0;
  for (const row of platoStats) {
    const count = Number(row.count || 0);
    totalPlatos += count;
    const isAvailable =
      row.disponibilidad === true ||
      row.disponibilidad === 1 ||
      row.disponibilidad === "1" ||
      row.disponibilidad === "true";
    if (isAvailable) platosDisponibles += count;
  }

  const ingredientesBajoStock = ingredientesBajoStockEntities.map((ing) => ({
    ingredienteID: ing.ingredienteID,
    nombre: ing.nombre,
    cantidad: ing.cantidad,
    stockMinimo: ing.stockMinimo,
    unidad: ing.unidad,
    inventarioNombre: ing.inventario?.nombre || "Sin asignar",
  }));

  return [
    {
      pedidosActivos,
      totalPedidos,
      pedidosPorEstado,
      mesasDisponibles,
      mesasOcupadas,
      totalMesas,
      platosDisponibles,
      totalPlatos,
      ingredientesBajoStock,
      turnosHoy: turnosHoy.map((t) => ({
        turnoID: t.turnoID,
        horaInicio: t.horaInicio,
        horaFin: t.horaFin,
        empleadoNombre: t.empleado?.nombre || "",
        rol: t.empleado?.rol || "",
      })),
      ventasTotales: Number(ventasTotales.toFixed(2)),
      ticketPromedio,
      ventasPorCategoria,
      topPlatos,
    },
    null,
  ];
}

export async function exportPedidosCsvService(filters = {}) {
  const ds = getDataSource();
  const where = {};
  if (filters.estado) where.estado = filters.estado;

  const pedidos = await ds.getRepository(PedidoSchema).find({
    where,
    relations: {
      mesa: true,
      empleado: true,
      detalles: { plato: true },
    },
    order: { pedidoID: "DESC" },
  });

  const header = [
    "PedidoID",
    "Fecha",
    "Mesa",
    "Empleado",
    "Estado",
    "Platos",
    "Total",
    "Notas",
  ].join(",");

  const rows = pedidos.map((p) => {
    const fechaIso = p.fecha ? new Date(p.fecha).toISOString() : "";
    const platosResumen = (p.detalles || [])
      .map((d) => `${d.cantidad}x ${d.plato?.nombre || `Plato #${d.platoID}`}`)
      .join(" | ");

    return [
      escapeCsvCell(p.pedidoID),
      escapeCsvCell(fechaIso),
      escapeCsvCell(p.mesa?.nombre || "Sin mesa"),
      escapeCsvCell(p.empleado?.nombre || "Staff"),
      escapeCsvCell(p.estado),
      escapeCsvCell(platosResumen),
      escapeCsvCell(Number(p.total || 0).toFixed(2)),
      escapeCsvCell(p.notas || ""),
    ].join(",");
  });

  return [`\uFEFF${[header, ...rows].join("\r\n")}`, null];
}
