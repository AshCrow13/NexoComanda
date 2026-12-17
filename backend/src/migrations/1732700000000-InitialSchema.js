"use strict";
import { Table } from "typeorm";

export class InitialSchema1732700000000 {
  name = "InitialSchema1732700000000";

  async up(queryRunner) {
    const isSqlJs = queryRunner.connection.options.type === "sqljs";
    const tsType = isSqlJs ? "datetime" : "timestamp";
    const pkType = isSqlJs ? "integer" : "int";

    await queryRunner.createTable(
      new Table({
        name: "empleado",
        columns: [
          {
            name: "empleadoID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "nombre", type: "varchar", length: "100", isNullable: false },
          {
            name: "contacto",
            type: "varchar",
            length: "100",
            isNullable: true,
          },
          {
            name: "rol",
            type: "varchar",
            length: "30",
            isNullable: false,
            default: "'Mesero'",
          },
          {
            name: "email",
            type: "varchar",
            length: "120",
            isNullable: false,
            isUnique: true,
          },
          {
            name: "password",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          {
            name: "createdAt",
            type: tsType,
            isNullable: false,
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updatedAt",
            type: tsType,
            isNullable: false,
            default: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "proveedor",
        columns: [
          {
            name: "proveedorID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "nombre", type: "varchar", length: "100", isNullable: false },
          {
            name: "contacto",
            type: "varchar",
            length: "100",
            isNullable: true,
          },
          {
            name: "direccion",
            type: "varchar",
            length: "255",
            isNullable: true,
          },
          {
            name: "email",
            type: "varchar",
            length: "120",
            isNullable: true,
            isUnique: true,
          },
          {
            name: "createdAt",
            type: tsType,
            isNullable: false,
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "updatedAt",
            type: tsType,
            isNullable: false,
            default: "CURRENT_TIMESTAMP",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "mesa",
        columns: [
          {
            name: "mesaID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "nombre",
            type: "varchar",
            length: "60",
            isNullable: false,
            isUnique: true,
          },
          { name: "capacidad", type: "int", isNullable: false, default: 4 },
          {
            name: "estado",
            type: "varchar",
            length: "30",
            isNullable: false,
            default: "'disponible'",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "turno",
        columns: [
          {
            name: "turnoID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "fecha", type: "varchar", length: "20", isNullable: false },
          {
            name: "horaInicio",
            type: "varchar",
            length: "10",
            isNullable: false,
          },
          { name: "horaFin", type: "varchar", length: "10", isNullable: false },
          { name: "empleadoID", type: "int", isNullable: false },
        ],
        foreignKeys: [
          {
            name: "FK_TURNO_EMPLEADO",
            columnNames: ["empleadoID"],
            referencedTableName: "empleado",
            referencedColumnNames: ["empleadoID"],
            onDelete: "CASCADE",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "inventario",
        columns: [
          {
            name: "inventarioID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "nombre", type: "varchar", length: "100", isNullable: false },
          { name: "fecha", type: "varchar", length: "20", isNullable: false },
          {
            name: "estado",
            type: "varchar",
            length: "30",
            isNullable: false,
            default: "'activo'",
          },
          { name: "proveedorID", type: "int", isNullable: true },
          { name: "empleadoID", type: "int", isNullable: true },
        ],
        foreignKeys: [
          {
            name: "FK_INVENTARIO_PROVEEDOR",
            columnNames: ["proveedorID"],
            referencedTableName: "proveedor",
            referencedColumnNames: ["proveedorID"],
            onDelete: "SET NULL",
          },
          {
            name: "FK_INVENTARIO_EMPLEADO",
            columnNames: ["empleadoID"],
            referencedTableName: "empleado",
            referencedColumnNames: ["empleadoID"],
            onDelete: "SET NULL",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "ingrediente",
        columns: [
          {
            name: "ingredienteID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "nombre", type: "varchar", length: "100", isNullable: false },
          { name: "cantidad", type: "int", isNullable: false, default: 0 },
          { name: "porcion", type: "int", isNullable: false, default: 1 },
          {
            name: "unidad",
            type: "varchar",
            length: "30",
            isNullable: false,
            default: "'unidades'",
          },
          { name: "stockMinimo", type: "int", isNullable: false, default: 5 },
          { name: "inventarioID", type: "int", isNullable: true },
        ],
        foreignKeys: [
          {
            name: "FK_INGREDIENTE_INVENTARIO",
            columnNames: ["inventarioID"],
            referencedTableName: "inventario",
            referencedColumnNames: ["inventarioID"],
            onDelete: "SET NULL",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "plato",
        columns: [
          {
            name: "platoID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "nombre",
            type: "varchar",
            length: "100",
            isNullable: false,
            isUnique: true,
          },
          { name: "descripcion", type: "text", isNullable: true },
          {
            name: "categoria",
            type: "varchar",
            length: "30",
            isNullable: false,
            default: "'plato_principal'",
          },
          {
            name: "precio",
            type: "decimal",
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: "disponibilidad",
            type: "boolean",
            isNullable: false,
            default: true,
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "plato_ingrediente",
        columns: [
          {
            name: "id",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "platoID", type: "int", isNullable: false },
          { name: "ingredienteID", type: "int", isNullable: false },
          {
            name: "cantidadNecesaria",
            type: "int",
            isNullable: false,
            default: 1,
          },
        ],
        indices: [
          {
            name: "IDX_PLATO_INGREDIENTE_UNIQUE",
            columnNames: ["platoID", "ingredienteID"],
            isUnique: true,
          },
        ],
        foreignKeys: [
          {
            name: "FK_PLATO_INGREDIENTE_PLATO",
            columnNames: ["platoID"],
            referencedTableName: "plato",
            referencedColumnNames: ["platoID"],
            onDelete: "CASCADE",
          },
          {
            name: "FK_PLATO_INGREDIENTE_INGREDIENTE",
            columnNames: ["ingredienteID"],
            referencedTableName: "ingrediente",
            referencedColumnNames: ["ingredienteID"],
            onDelete: "CASCADE",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "pedido",
        columns: [
          {
            name: "pedidoID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          {
            name: "fecha",
            type: tsType,
            isNullable: false,
            default: "CURRENT_TIMESTAMP",
          },
          {
            name: "estado",
            type: "varchar",
            length: "30",
            isNullable: false,
            default: "'pendiente'",
          },
          {
            name: "total",
            type: "decimal",
            precision: 10,
            scale: 2,
            isNullable: false,
            default: 0,
          },
          { name: "notas", type: "text", isNullable: true },
          { name: "mesaID", type: "int", isNullable: true },
          { name: "empleadoID", type: "int", isNullable: true },
        ],
        foreignKeys: [
          {
            name: "FK_PEDIDO_MESA",
            columnNames: ["mesaID"],
            referencedTableName: "mesa",
            referencedColumnNames: ["mesaID"],
            onDelete: "SET NULL",
          },
          {
            name: "FK_PEDIDO_EMPLEADO",
            columnNames: ["empleadoID"],
            referencedTableName: "empleado",
            referencedColumnNames: ["empleadoID"],
            onDelete: "SET NULL",
          },
        ],
      }),
      true,
    );

    await queryRunner.createTable(
      new Table({
        name: "pedido_detalle",
        columns: [
          {
            name: "detalleID",
            type: pkType,
            isPrimary: true,
            isGenerated: true,
            generationStrategy: "increment",
          },
          { name: "pedidoID", type: "int", isNullable: false },
          { name: "platoID", type: "int", isNullable: false },
          { name: "cantidad", type: "int", isNullable: false, default: 1 },
          {
            name: "precioUnitario",
            type: "decimal",
            precision: 10,
            scale: 2,
            isNullable: false,
          },
          {
            name: "subtotal",
            type: "decimal",
            precision: 10,
            scale: 2,
            isNullable: false,
          },
        ],
        foreignKeys: [
          {
            name: "FK_PEDIDO_DETALLE_PEDIDO",
            columnNames: ["pedidoID"],
            referencedTableName: "pedido",
            referencedColumnNames: ["pedidoID"],
            onDelete: "CASCADE",
          },
          {
            name: "FK_PEDIDO_DETALLE_PLATO",
            columnNames: ["platoID"],
            referencedTableName: "plato",
            referencedColumnNames: ["platoID"],
            onDelete: "RESTRICT",
          },
        ],
      }),
      true,
    );
  }

  async down(queryRunner) {
    const tables = [
      "pedido_detalle",
      "pedido",
      "plato_ingrediente",
      "plato",
      "ingrediente",
      "inventario",
      "turno",
      "mesa",
      "proveedor",
      "empleado",
    ];
    for (const table of tables) {
      await queryRunner.dropTable(table, true, true, true);
    }
  }
}
