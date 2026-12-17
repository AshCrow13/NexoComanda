"use strict";
import { getDataSource } from "./configDb.js";
import { BRAND } from "./brand.js";
import { encryptPassword } from "../helpers/bcrypt.helper.js";
import { getLocalDateString } from "../helpers/date.helper.js";
import EmpleadoSchema, { ROLES } from "../entity/Empleado.entity.js";
import MesaSchema from "../entity/Mesa.entity.js";
import ProveedorSchema from "../entity/Proveedor.entity.js";
import InventarioSchema from "../entity/Inventario.entity.js";
import IngredienteSchema from "../entity/Ingrediente.entity.js";
import PlatoSchema from "../entity/Plato.entity.js";
import IngredientePlatoSchema from "../entity/ingredientes_plato.entity.js";
import PedidoSchema from "../entity/Pedido.entity.js";
import PedidoDetalleSchema from "../entity/PedidoDetalle.entity.js";
import TurnoSchema from "../entity/Turno.entity.js";

/**
 * Pobla la base de datos con datos ficticios de demostración de forma idempotente.
 * @param {import("typeorm").DataSource} [dataSource]
 */
export async function seedDatabase(dataSource = getDataSource()) {
  const empleadoRepo = dataSource.getRepository(EmpleadoSchema);
  const existingCount = await empleadoRepo.count();
  if (existingCount > 0) return;

  const today = getLocalDateString();
  const demoPasswordHash = await encryptPassword("Demo1234!");

  const [admin, jefe, chef, mesero] = await empleadoRepo.save([
    empleadoRepo.create({
      nombre: "Camila Rojas",
      contacto: "+56 9 4120 8810",
      email: `admin@${BRAND.emailDomain}`,
      password: demoPasswordHash,
      rol: ROLES.ADMINISTRADOR,
    }),
    empleadoRepo.create({
      nombre: "Martín Vera",
      contacto: "+56 9 5230 7741",
      email: `jefe@${BRAND.emailDomain}`,
      password: demoPasswordHash,
      rol: ROLES.JEFE_COCINA,
    }),
    empleadoRepo.create({
      nombre: "Sofía Paredes",
      contacto: "+56 9 6340 9922",
      email: `chef@${BRAND.emailDomain}`,
      password: demoPasswordHash,
      rol: ROLES.CHEF,
    }),
    empleadoRepo.create({
      nombre: "Lucas Morales",
      contacto: "+56 9 7450 6633",
      email: `mesero@${BRAND.emailDomain}`,
      password: demoPasswordHash,
      rol: ROLES.MESERO,
    }),
  ]);

  const mesaRepo = dataSource.getRepository(MesaSchema);
  const mesas = await mesaRepo.save([
    mesaRepo.create({ nombre: "Mesa 1", capacidad: 2, estado: "ocupada" }),
    mesaRepo.create({ nombre: "Mesa 2", capacidad: 4, estado: "ocupada" }),
    mesaRepo.create({ nombre: "Mesa 3", capacidad: 4, estado: "disponible" }),
    mesaRepo.create({ nombre: "Mesa 4", capacidad: 6, estado: "disponible" }),
    mesaRepo.create({ nombre: "Mesa 5", capacidad: 4, estado: "reservada" }),
    mesaRepo.create({
      nombre: "Barra Terraza",
      capacidad: 2,
      estado: "disponible",
    }),
  ]);

  const proveedorRepo = dataSource.getRepository(ProveedorSchema);
  const [provCarnes, provHuerto, provBodega] = await proveedorRepo.save([
    proveedorRepo.create({
      nombre: "Frigorífico del Sur",
      contacto: "+56 41 290 1100",
      direccion: "Av. Industrial 450, Concepción",
      email: "ventas@frigosur.cl",
    }),
    proveedorRepo.create({
      nombre: "Huerto Valle Verde",
      contacto: "+56 41 288 3340",
      direccion: "Camino Rural Km 8, Chillán",
      email: "pedidos@valleverde.cl",
    }),
    proveedorRepo.create({
      nombre: "Distribuidora Austral",
      contacto: "+56 41 275 9080",
      direccion: "Parque Logístico 120, Talcahuano",
      email: "contacto@australdist.cl",
    }),
  ]);

  const inventarioRepo = dataSource.getRepository(InventarioSchema);
  const [invSecos, invFrios, invVerduras] = await inventarioRepo.save([
    inventarioRepo.create({
      nombre: "Despensa Secos y Bebidas",
      fecha: today,
      estado: "activo",
      proveedorID: provBodega.proveedorID,
      empleadoID: jefe.empleadoID,
    }),
    inventarioRepo.create({
      nombre: "Cámara de Fríos y Carnes",
      fecha: today,
      estado: "activo",
      proveedorID: provCarnes.proveedorID,
      empleadoID: jefe.empleadoID,
    }),
    inventarioRepo.create({
      nombre: "Huerto y Frescos",
      fecha: today,
      estado: "activo",
      proveedorID: provHuerto.proveedorID,
      empleadoID: chef.empleadoID,
    }),
  ]);

  const ingredienteRepo = dataSource.getRepository(IngredienteSchema);
  const ingredientes = await ingredienteRepo.save([
    ingredienteRepo.create({
      nombre: "Lomo vetado",
      cantidad: 28,
      porcion: 1,
      unidad: "porciones",
      stockMinimo: 8,
      inventarioID: invFrios.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Salmón fresco",
      cantidad: 16,
      porcion: 1,
      unidad: "filetes",
      stockMinimo: 6,
      inventarioID: invFrios.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Pechuga de pollo",
      cantidad: 22,
      porcion: 1,
      unidad: "unidades",
      stockMinimo: 8,
      inventarioID: invFrios.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Queso provolone",
      cantidad: 4,
      porcion: 1,
      unidad: "unidades",
      stockMinimo: 6,
      inventarioID: invFrios.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Lechuga hidropónica",
      cantidad: 18,
      porcion: 1,
      unidad: "unidades",
      stockMinimo: 5,
      inventarioID: invVerduras.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Tomate cherry",
      cantidad: 25,
      porcion: 1,
      unidad: "porciones",
      stockMinimo: 6,
      inventarioID: invVerduras.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Palta Hass",
      cantidad: 3,
      porcion: 1,
      unidad: "unidades",
      stockMinimo: 8,
      inventarioID: invVerduras.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Papa nativa",
      cantidad: 40,
      porcion: 1,
      unidad: "porciones",
      stockMinimo: 10,
      inventarioID: invVerduras.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Arroz arbóreo",
      cantidad: 20,
      porcion: 1,
      unidad: "porciones",
      stockMinimo: 5,
      inventarioID: invSecos.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Chocolate bitter 70%",
      cantidad: 15,
      porcion: 1,
      unidad: "porciones",
      stockMinimo: 4,
      inventarioID: invSecos.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Limón sutil",
      cantidad: 30,
      porcion: 1,
      unidad: "unidades",
      stockMinimo: 8,
      inventarioID: invVerduras.inventarioID,
    }),
    ingredienteRepo.create({
      nombre: "Agua mineral con gas",
      cantidad: 36,
      porcion: 1,
      unidad: "botellas",
      stockMinimo: 10,
      inventarioID: invSecos.inventarioID,
    }),
  ]);

  const byName = Object.fromEntries(
    ingredientes.map((ing) => [ing.nombre, ing]),
  );

  const platoRepo = dataSource.getRepository(PlatoSchema);
  const platos = await platoRepo.save([
    platoRepo.create({
      nombre: "Provoleta a la Brasa",
      descripcion:
        "Queso provolone fundido al horno de leña con tomates cherry confitados y orégano fresco.",
      categoria: "entrada",
      precio: 7900,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Ceviche de Salmón Austral",
      descripcion:
        "Cubos de salmón fresco marinados en limón sutil, palta Hass y cilantro.",
      categoria: "entrada",
      precio: 9500,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Lomo Vetado a la Parrilla",
      descripcion:
        "Corte de 320g sellado a la brasa acompañado de papas nativas rústicas al romero.",
      categoria: "plato_principal",
      precio: 16900,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Salmón Grillado con Risotto",
      descripcion:
        "Filete de salmón sellado sobre cremoso risotto de limón sutil y hierbas.",
      categoria: "plato_principal",
      precio: 15400,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Pollo Campestre a las Hierbas",
      descripcion:
        "Pechuga grillada marinada con limón y acompañada de papas nativas doradas.",
      categoria: "plato_principal",
      precio: 12500,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Ensalada César de Pollo",
      descripcion:
        "Mix de lechuga hidropónica crocante, pechuga grillada y tomates cherry.",
      categoria: "ensalada",
      precio: 8900,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Ensalada Verde & Palta",
      descripcion:
        "Hojas verdes frescas, láminas de palta Hass, tomate cherry y vinagreta cítrica.",
      categoria: "ensalada",
      precio: 7400,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Volcán de Chocolate 70%",
      descripcion:
        "Bizcocho tibio de cacao amargo con centro fundido y crema cítrica.",
      categoria: "postre",
      precio: 5900,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Limonada Menta & Jengibre",
      descripcion:
        "Bebida artesanal recién preparada con limón sutil y agua gasificada.",
      categoria: "bebida",
      precio: 3600,
      disponibilidad: true,
    }),
    platoRepo.create({
      nombre: "Agua Mineral Gasificada",
      descripcion:
        "Botella individual de 500 ml bien fría con rodaja de limón.",
      categoria: "bebida",
      precio: 2800,
      disponibilidad: true,
    }),
  ]);

  const platoByName = Object.fromEntries(platos.map((p) => [p.nombre, p]));

  const platoIngRepo = dataSource.getRepository(IngredientePlatoSchema);
  const recetas = [
    ["Provoleta a la Brasa", "Queso provolone", 1],
    ["Provoleta a la Brasa", "Tomate cherry", 1],
    ["Ceviche de Salmón Austral", "Salmón fresco", 1],
    ["Ceviche de Salmón Austral", "Limón sutil", 2],
    ["Ceviche de Salmón Austral", "Palta Hass", 1],
    ["Lomo Vetado a la Parrilla", "Lomo vetado", 1],
    ["Lomo Vetado a la Parrilla", "Papa nativa", 2],
    ["Salmón Grillado con Risotto", "Salmón fresco", 1],
    ["Salmón Grillado con Risotto", "Arroz arbóreo", 1],
    ["Pollo Campestre a las Hierbas", "Pechuga de pollo", 1],
    ["Pollo Campestre a las Hierbas", "Papa nativa", 1],
    ["Ensalada César de Pollo", "Lechuga hidropónica", 1],
    ["Ensalada César de Pollo", "Pechuga de pollo", 1],
    ["Ensalada Verde & Palta", "Lechuga hidropónica", 1],
    ["Ensalada Verde & Palta", "Palta Hass", 1],
    ["Volcán de Chocolate 70%", "Chocolate bitter 70%", 1],
    ["Limonada Menta & Jengibre", "Limón sutil", 2],
    ["Agua Mineral Gasificada", "Agua mineral con gas", 1],
  ];

  await platoIngRepo.save(
    recetas.map(([platoNombre, ingNombre, cantidadNecesaria]) =>
      platoIngRepo.create({
        platoID: platoByName[platoNombre].platoID,
        ingredienteID: byName[ingNombre].ingredienteID,
        cantidadNecesaria,
      }),
    ),
  );

  const turnoRepo = dataSource.getRepository(TurnoSchema);
  await turnoRepo.save([
    turnoRepo.create({
      fecha: today,
      horaInicio: "09:00",
      horaFin: "17:00",
      empleadoID: admin.empleadoID,
    }),
    turnoRepo.create({
      fecha: today,
      horaInicio: "10:00",
      horaFin: "18:00",
      empleadoID: jefe.empleadoID,
    }),
    turnoRepo.create({
      fecha: today,
      horaInicio: "12:00",
      horaFin: "20:00",
      empleadoID: chef.empleadoID,
    }),
    turnoRepo.create({
      fecha: today,
      horaInicio: "12:30",
      horaFin: "21:30",
      empleadoID: mesero.empleadoID,
    }),
  ]);

  const pedidoRepo = dataSource.getRepository(PedidoSchema);
  const detalleRepo = dataSource.getRepository(PedidoDetalleSchema);

  const crearPedidoEjemplo = async ({
    mesa,
    empleado,
    estado,
    notas,
    items,
  }) => {
    const total = items.reduce(
      (sum, item) => sum + Number(item.plato.precio) * item.cantidad,
      0,
    );
    const pedido = await pedidoRepo.save(
      pedidoRepo.create({
        mesaID: mesa.mesaID,
        empleadoID: empleado.empleadoID,
        estado,
        notas,
        total,
      }),
    );
    await detalleRepo.save(
      items.map((item) =>
        detalleRepo.create({
          pedidoID: pedido.pedidoID,
          platoID: item.plato.platoID,
          cantidad: item.cantidad,
          precioUnitario: Number(item.plato.precio),
          subtotal: Number(item.plato.precio) * item.cantidad,
        }),
      ),
    );
  };

  await crearPedidoEjemplo({
    mesa: mesas[0],
    empleado: mesero,
    estado: "pendiente",
    notas: "Lomo término tres cuartos, sin sal extra",
    items: [
      { plato: platoByName["Provoleta a la Brasa"], cantidad: 1 },
      { plato: platoByName["Lomo Vetado a la Parrilla"], cantidad: 1 },
      { plato: platoByName["Limonada Menta & Jengibre"], cantidad: 2 },
    ],
  });

  await crearPedidoEjemplo({
    mesa: mesas[1],
    empleado: mesero,
    estado: "en_preparacion",
    notas: "Entrada y fondo juntos",
    items: [
      { plato: platoByName["Salmón Grillado con Risotto"], cantidad: 2 },
      { plato: platoByName["Ensalada Verde & Palta"], cantidad: 1 },
    ],
  });

  await crearPedidoEjemplo({
    mesa: mesas[2],
    empleado: mesero,
    estado: "entregado",
    notas: "Mesa cerrada y conforme",
    items: [
      { plato: platoByName["Pollo Campestre a las Hierbas"], cantidad: 1 },
      { plato: platoByName["Volcán de Chocolate 70%"], cantidad: 1 },
      { plato: platoByName["Agua Mineral Gasificada"], cantidad: 1 },
    ],
  });

  console.log(`=> Seed inicial de ${BRAND.name} completado`);
}
