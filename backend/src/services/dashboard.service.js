"use strict";
import { getDataSource } from "../config/configDb.js";
import { getLocalDateString } from "../helpers/date.helper.js";
import PedidoSchema, { ESTADOS_PEDIDO } from "../entity/Pedido.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";
import TurnoSchema from "../entity/Turno.entity.js";

function escapeCsvCell(value) {
  const str = String(value ?? "");
  const safe = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export async function getDashboardResumenService() {
  const ds = getDataSource();
  const today = getLocalDateString();

  const [pedidos, mesas, ingredientes, platos, turnosHoy] = await Promise.all([
    ds.getRepository(PedidoSchema).find({
      relations: { detalles: { plato: true } },
    }),
    ds.getRepository(MesaSchema).find(),
    ds.getRepository(IngredienteSchema).find({ relations: { inventario: true } }),
    ds.getRepository(PlatoSchema).find(),
    ds.getRepository(TurnoSchema).find({ where: { fecha: today }, relations: { empleado: true } }),
  ]);

  const pedidosPorEstado = Object.fromEntries(ESTADOS_PEDIDO.map((e) => [e, 0]));
  const categoriaMap = new Map();
  const platoMap = new Map();

  let ventasTotales = 0;
  let pedidosValidos = 0;

  for (const pedido of pedidos) {
    pedidosPorEstado[pedido.estado] = (pedidosPorEstado[pedido.estado] || 0) + 1;
    if (pedido.estado !== "cancelado") {
      ventasTotales += Number(pedido.total || 0);
      pedidosValidos += 1;

      for (const det of pedido.detalles || []) {
        const categoria = det.plato?.categoria || "otros";
        const platoNombre = det.plato?.nombre || `Plato #${det.platoID}`;
        const unidades = Number(det.cantidad || 0);
        const subtotal = Number(det.subtotal || 0);

        const catEntry = categoriaMap.get(categoria) || { categoria, total: 0, unidades: 0 };
        catEntry.total = Number((catEntry.total + subtotal).toFixed(2));
        catEntry.unidades += unidades;
        categoriaMap.set(categoria, catEntry);

        const platoEntry = platoMap.get(det.platoID) || {
          platoID: det.platoID,
          nombre: platoNombre,
          categoria,
          unidades: 0,
          total: 0,
        };
        platoEntry.unidades += unidades;
        platoEntry.total = Number((platoEntry.total + subtotal).toFixed(2));
        platoMap.set(det.platoID, platoEntry);
      }
    }
  }

  const ventasPorCategoria = Array.from(categoriaMap.values()).sort(
    (a, b) => b.total - a.total
  );

  const topPlatos = Array.from(platoMap.values())
    .sort((a, b) => b.unidades - a.unidades || b.total - a.total)
    .slice(0, 5);

  const ticketPromedio =
    pedidosValidos > 0 ? Number((ventasTotales / pedidosValidos).toFixed(2)) : 0;

  const pedidosActivos = pedidos.filter((p) =>
    ["pendiente", "en_preparacion", "listo"].includes(p.estado)
  ).length;

  const mesasDisponibles = mesas.filter((m) => m.estado === "disponible").length;
  const mesasOcupadas = mesas.filter((m) => m.estado === "ocupada").length;

  const ingredientesBajoStock = ingredientes
    .filter((ing) => ing.cantidad <= ing.stockMinimo)
    .map((ing) => ({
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
      totalPedidos: pedidos.length,
      pedidosPorEstado,
      mesasDisponibles,
      mesasOcupadas,
      totalMesas: mesas.length,
      platosDisponibles: platos.filter((p) => p.disponibilidad).length,
      totalPlatos: platos.length,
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
