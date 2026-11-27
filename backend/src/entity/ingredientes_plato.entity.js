"use strict";
import { EntitySchema } from "typeorm";

const IngredientePlatoSchema = new EntitySchema({
  name: "IngredientePlato",
  tableName: "plato_ingrediente",
  columns: {
    id: {
      type: "int",
      primary: true,
      generated: true,
    },
    platoID: {
      type: "int",
      nullable: false,
    },
    ingredienteID: {
      type: "int",
      nullable: false,
    },
    cantidadNecesaria: {
      type: "int",
      nullable: false,
      default: 1,
    },
  },
  indices: [
    {
      name: "IDX_PLATO_INGREDIENTE_UNIQUE",
      columns: ["platoID", "ingredienteID"],
      unique: true,
    },
  ],
  relations: {
    plato: {
      target: "Plato",
      type: "many-to-one",
      joinColumn: { name: "platoID" },
      onDelete: "CASCADE",
    },
    ingrediente: {
      target: "Ingrediente",
      type: "many-to-one",
      joinColumn: { name: "ingredienteID" },
      onDelete: "CASCADE",
    },
  },
});

export default IngredientePlatoSchema;
