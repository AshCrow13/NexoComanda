"use strict";
import { EntitySchema } from "typeorm";

export const ROLES = {
  ADMINISTRADOR: "Administrador",
  JEFE_COCINA: "JefeCocina",
  CHEF: "Chef",
  MESERO: "Mesero",
};

export const ROL_VALUES = Object.values(ROLES);

const EmpleadoSchema = new EntitySchema({
  name: "Empleado",
  tableName: "empleado",
  columns: {
    empleadoID: {
      type: "int",
      primary: true,
      generated: true,
    },
    nombre: {
      type: "varchar",
      length: 100,
      nullable: false,
    },
    contacto: {
      type: "varchar",
      length: 100,
      nullable: true,
    },
    rol: {
      type: "varchar",
      length: 30,
      nullable: false,
      default: ROLES.MESERO,
    },
    email: {
      type: "varchar",
      length: 120,
      nullable: false,
      unique: true,
    },
    password: {
      type: "varchar",
      length: 255,
      nullable: false,
      select: false,
    },
    createdAt: {
      createDate: true,
    },
    updatedAt: {
      updateDate: true,
    },
  },
  relations: {
    turnos: {
      target: "Turno",
      type: "one-to-many",
      inverseSide: "empleado",
    },
    inventarios: {
      target: "Inventario",
      type: "one-to-many",
      inverseSide: "empleado",
    },
    pedidos: {
      target: "Pedido",
      type: "one-to-many",
      inverseSide: "empleado",
    },
  },
});

export default EmpleadoSchema;
