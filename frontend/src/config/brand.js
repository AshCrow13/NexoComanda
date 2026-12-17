export const BRAND = {
  name: "NexoComanda",
  tagline: "Gestión gastronómica y carta digital",
  emailDomain: "nexocomanda.cl",
  address: "Av. Libertad 420, Concepción, Chile",
  phone: "+56 41 240 8190",
  email: "contacto@nexocomanda.cl",
  hours: "Mar a Dom · 12:30 – 23:30 hrs",
};

export const DEMO_ACCOUNTS = [
  {
    rol: "Administrador",
    nombre: "Camila Rojas",
    email: "admin@nexocomanda.cl",
    password: "Demo1234!",
    descripcion: "Acceso total: personal, proveedores, mesas, menú y reportes.",
  },
  {
    rol: "JefeCocina",
    nombre: "Martín Vera",
    email: "jefe@nexocomanda.cl",
    password: "Demo1234!",
    descripcion: "Gestiona carta, recetas, inventario, ingredientes y turnos.",
  },
  {
    rol: "Chef",
    nombre: "Sofía Paredes",
    email: "chef@nexocomanda.cl",
    password: "Demo1234!",
    descripcion: "Controla cocina, estados de pedidos y stock de ingredientes.",
  },
  {
    rol: "Mesero",
    nombre: "Lucas Morales",
    email: "mesero@nexocomanda.cl",
    password: "Demo1234!",
    descripcion: "Toma comandas multi-plato y actualiza estado de mesas.",
  },
];

export const CATEGORIA_LABELS = {
  entrada: "Entradas",
  plato_principal: "Platos Principales",
  ensalada: "Ensaladas",
  postre: "Postres",
  bebida: "Bebidas",
};

export const ESTADO_PEDIDO_LABELS = {
  pendiente: "Pendiente",
  en_preparacion: "En preparación",
  listo: "Listo para servir",
  entregado: "Entregado",
  cancelado: "Cancelado",
};

export const ESTADO_PEDIDO_TONES = {
  pendiente: "warning",
  en_preparacion: "info",
  listo: "success",
  entregado: "neutral",
  cancelado: "danger",
};

export const ESTADO_MESA_LABELS = {
  disponible: "Disponible",
  ocupada: "Ocupada",
  reservada: "Reservada",
};

export function formatCLP(value) {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}
