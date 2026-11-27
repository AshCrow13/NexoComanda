"use strict";
import { EntitySchema } from "typeorm";

export const ESTADOS_INVENTARIO = ["activo", "en_revision", "cerrado"];

const InventarioSchema = new EntitySchema({
  name: "Inventario",
  tableName: "inventario",
  columns: {
    inventarioID: {
      type: "int",
      primary: true,
      generated: true,
    },
    nombre: {
      type: "varchar",
      length: 100,
      nullable: false,
    },
    fecha: {
      type: "varchar",
      length: 20,
      nullable: false,
    },
    estado: {
      type: "varchar",
      length: 30,
      nullable: false,
      default: "activo",
    },
    proveedorID: {
      type: "int",
      nullable: true,
    },
    empleadoID: {
      type: "int",
      nullable: true,
    },
  },
  relations: {
    proveedor: {
      target: "Proveedor",
      type: "many-to-one",
      joinColumn: { name: "proveedorID" },
      onDelete: "SET NULL",
    },
    empleado: {
      target: "Empleado",
      type: "many-to-one",
      joinColumn: { name: "empleadoID" },
      onDelete: "SET NULL",
    },
    ingredientes: {
      target: "Ingrediente",
      type: "one-to-many",
      inverseSide: "inventario",
    },
  },
});

export default InventarioSchema;
