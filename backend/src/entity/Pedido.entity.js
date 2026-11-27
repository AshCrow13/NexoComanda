"use strict";
import { EntitySchema } from "typeorm";

export const ESTADOS_PEDIDO = [
  "pendiente",
  "en_preparacion",
  "listo",
  "entregado",
  "cancelado",
];

const PedidoSchema = new EntitySchema({
  name: "Pedido",
  tableName: "pedido",
  columns: {
    pedidoID: {
      type: "int",
      primary: true,
      generated: true,
    },
    fecha: {
      createDate: true,
    },
    estado: {
      type: "varchar",
      length: 30,
      nullable: false,
      default: "pendiente",
    },
    total: {
      type: "decimal",
      precision: 10,
      scale: 2,
      nullable: false,
      default: 0,
    },
    notas: {
      type: "text",
      nullable: true,
    },
    mesaID: {
      type: "int",
      nullable: true,
    },
    empleadoID: {
      type: "int",
      nullable: true,
    },
  },
  relations: {
    mesa: {
      target: "Mesa",
      type: "many-to-one",
      joinColumn: { name: "mesaID" },
      onDelete: "SET NULL",
    },
    empleado: {
      target: "Empleado",
      type: "many-to-one",
      joinColumn: { name: "empleadoID" },
      onDelete: "SET NULL",
    },
    detalles: {
      target: "PedidoDetalle",
      type: "one-to-many",
      inverseSide: "pedido",
      cascade: true,
    },
  },
});

export default PedidoSchema;
