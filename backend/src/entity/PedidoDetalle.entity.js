"use strict";
import { EntitySchema } from "typeorm";

const PedidoDetalleSchema = new EntitySchema({
  name: "PedidoDetalle",
  tableName: "pedido_detalle",
  columns: {
    detalleID: {
      type: "int",
      primary: true,
      generated: true,
    },
    pedidoID: {
      type: "int",
      nullable: false,
    },
    platoID: {
      type: "int",
      nullable: false,
    },
    cantidad: {
      type: "int",
      nullable: false,
      default: 1,
    },
    precioUnitario: {
      type: "decimal",
      precision: 10,
      scale: 2,
      nullable: false,
    },
    subtotal: {
      type: "decimal",
      precision: 10,
      scale: 2,
      nullable: false,
    },
  },
  relations: {
    pedido: {
      target: "Pedido",
      type: "many-to-one",
      joinColumn: { name: "pedidoID" },
      onDelete: "CASCADE",
    },
    plato: {
      target: "Plato",
      type: "many-to-one",
      joinColumn: { name: "platoID" },
      onDelete: "RESTRICT",
    },
  },
});

export default PedidoDetalleSchema;
