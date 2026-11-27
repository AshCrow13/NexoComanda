"use strict";
import { EntitySchema } from "typeorm";

export const CATEGORIAS_PLATO = [
  "entrada",
  "plato_principal",
  "ensalada",
  "postre",
  "bebida",
];

const PlatoSchema = new EntitySchema({
  name: "Plato",
  tableName: "plato",
  columns: {
    platoID: {
      type: "int",
      primary: true,
      generated: true,
    },
    nombre: {
      type: "varchar",
      length: 100,
      nullable: false,
      unique: true,
    },
    descripcion: {
      type: "text",
      nullable: true,
    },
    categoria: {
      type: "varchar",
      length: 30,
      nullable: false,
      default: "plato_principal",
    },
    precio: {
      type: "decimal",
      precision: 10,
      scale: 2,
      nullable: false,
    },
    disponibilidad: {
      type: "boolean",
      nullable: false,
      default: true,
    },
  },
  relations: {
    ingredientesPlato: {
      target: "IngredientePlato",
      type: "one-to-many",
      inverseSide: "plato",
      cascade: true,
    },
  },
});

export default PlatoSchema;
