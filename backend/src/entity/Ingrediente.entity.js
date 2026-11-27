"use strict";
import { EntitySchema } from "typeorm";

const IngredienteSchema = new EntitySchema({
  name: "Ingrediente",
  tableName: "ingrediente",
  columns: {
    ingredienteID: {
      type: "int",
      primary: true,
      generated: true,
    },
    nombre: {
      type: "varchar",
      length: 100,
      nullable: false,
    },
    cantidad: {
      type: "int",
      nullable: false,
      default: 0,
    },
    porcion: {
      type: "int",
      nullable: false,
      default: 1,
    },
    unidad: {
      type: "varchar",
      length: 30,
      nullable: false,
      default: "unidades",
    },
    stockMinimo: {
      type: "int",
      nullable: false,
      default: 5,
    },
    inventarioID: {
      type: "int",
      nullable: true,
    },
  },
  relations: {
    inventario: {
      target: "Inventario",
      type: "many-to-one",
      joinColumn: { name: "inventarioID" },
      onDelete: "SET NULL",
    },
    platosIngrediente: {
      target: "IngredientePlato",
      type: "one-to-many",
      inverseSide: "ingrediente",
    },
  },
});

export default IngredienteSchema;
