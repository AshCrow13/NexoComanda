"use strict";
import { EntitySchema } from "typeorm";

const TurnoSchema = new EntitySchema({
  name: "Turno",
  tableName: "turno",
  columns: {
    turnoID: {
      type: "int",
      primary: true,
      generated: true,
    },
    fecha: {
      type: "varchar",
      length: 20,
      nullable: false,
    },
    horaInicio: {
      type: "varchar",
      length: 10,
      nullable: false,
    },
    horaFin: {
      type: "varchar",
      length: 10,
      nullable: false,
    },
    empleadoID: {
      type: "int",
      nullable: false,
    },
  },
  relations: {
    empleado: {
      target: "Empleado",
      type: "many-to-one",
      joinColumn: { name: "empleadoID" },
      onDelete: "CASCADE",
    },
  },
});

export default TurnoSchema;
