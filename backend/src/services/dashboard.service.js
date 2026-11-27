"use strict";
import { getDataSource } from "../config/configDb.js";
import PedidoSchema, { ESTADOS_PEDIDO } from "../entity/Pedido.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";
import TurnoSchema from "../entity/Turno.entity.js";

export async function getDashboardResumenService() {
  const ds = getDataSource();
  const today = new Date().toISOString().slice(0, 10);

  const [pedidos, mesas, ingredientes, platos, turnosHoy] = await Promise.all([
    ds.getRepository(PedidoSchema).find(),
    ds.getRepository(MesaSchema).find(),
    ds.getRepository(IngredienteSchema).find({ relations: { inventario: true } }),
    ds.getRepository(PlatoSchema).find(),
    ds.getRepository(TurnoSchema).find({ where: { fecha: today }, relations: { empleado: true } }),
  ]);

  const pedidosPorEstado = Object.fromEntries(ESTADOS_PEDIDO.map((e) => [e, 0]));
  let ventasTotales = 0;

  for (const pedido of pedidos) {
    pedidosPorEstado[pedido.estado] = (pedidosPorEstado[pedido.estado] || 0) + 1;
    if (pedido.estado !== "cancelado") {
      ventasTotales += Number(pedido.total || 0);
    }
  }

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
    },
    null,
  ];
}
