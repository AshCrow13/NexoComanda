"use strict";
import EmpleadoSchema from "./Empleado.entity.js";
import MesaSchema from "./Mesa.entity.js";
import ProveedorSchema from "./Proveedor.entity.js";
import InventarioSchema from "./Inventario.entity.js";
import IngredienteSchema from "./Ingrediente.entity.js";
import PlatoSchema from "./Plato.entity.js";
import IngredientePlatoSchema from "./ingredientes_plato.entity.js";
import PedidoSchema from "./Pedido.entity.js";
import PedidoDetalleSchema from "./PedidoDetalle.entity.js";
import TurnoSchema from "./Turno.entity.js";

const entities = [
  EmpleadoSchema,
  MesaSchema,
  ProveedorSchema,
  InventarioSchema,
  IngredienteSchema,
  PlatoSchema,
  IngredientePlatoSchema,
  PedidoSchema,
  PedidoDetalleSchema,
  TurnoSchema,
];

export default entities;
