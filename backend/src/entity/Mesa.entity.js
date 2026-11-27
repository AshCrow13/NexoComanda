"use strict";
import { EntitySchema } from "typeorm";

export const ESTADOS_MESA = ["disponible", "ocupada", "reservada"];

const MesaSchema = new EntitySchema({
  name: "Mesa",
  tableName: "mesa",
  columns: {
    mesaID: {
      type: "int",
      primary: true,
      generated: true,
    },
    nombre: {
      type: "varchar",
      length: 60,
      nullable: false,
      unique: true,
    },
    capacidad: {
      type: "int",
      nullable: false,
      default: 4,
    },
    estado: {
      type: "varchar",
      length: 30,
      nullable: false,
      default: "disponible",
    },
  },
  relations: {
    pedidos: {
      target: "Pedido",
      type: "one-to-many",
      inverseSide: "mesa",
    },
  },
});

export default MesaSchema;
