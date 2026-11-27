"use strict";
import { BRAND } from "./brand.js";

export const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: `${BRAND.name} API`,
    version: "2.0.0",
    description: `${BRAND.description}. Documentación interactiva con autenticación JWT (Bearer o Cookie HttpOnly) y control de acceso basado en roles (RBAC).`,
  },
  servers: [{ url: "/api", description: "Servidor principal" }],
  tags: [
    { name: "Health", description: "Estado del servicio" },
    { name: "Auth", description: "Autenticación y sesión actual" },
    { name: "Dashboard", description: "Métricas operativas agregadas" },
    { name: "Platos", description: "Carta pública y recetas de platos" },
    { name: "Pedidos", description: "Comandas multi-plato y estados de cocina" },
    { name: "Mesas", description: "Control de mesas del salón" },
    { name: "Ingredientes", description: "Stock de ingredientes y alertas" },
    { name: "Inventario", description: "Bodegas y registros de inventario" },
    { name: "Proveedores", description: "Gestión de proveedores" },
    { name: "Empleados", description: "Gestión de personal y roles (Admin)" },
    { name: "Turnos", description: "Planificación de turnos del equipo" },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
      },
      cookieAuth: {
        type: "apiKey",
        in: "cookie",
        name: "jwt",
      },
    },
  },
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Verifica la disponibilidad de la API",
        responses: { 200: { description: "API operativa" } },
      },
    },
    "/auth/login": {
      post: {
        tags: ["Auth"],
        summary: "Inicia sesión y emite token JWT + cookie HttpOnly",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["email", "password"],
                properties: {
                  email: { type: "string", example: `admin@${BRAND.emailDomain}` },
                  password: { type: "string", example: "Demo1234!" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Inicio de sesión exitoso" },
          401: { description: "Credenciales inválidas" },
        },
      },
    },
    "/auth/logout": {
      post: {
        tags: ["Auth"],
        summary: "Cierra sesión limpiando la cookie JWT",
        responses: { 200: { description: "Sesión cerrada" } },
      },
    },
    "/auth/me": {
      get: {
        tags: ["Auth"],
        summary: "Obtiene el perfil del empleado autenticado",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: {
          200: { description: "Perfil del empleado" },
          401: { description: "No autenticado" },
        },
      },
      patch: {
        tags: ["Auth"],
        summary: "Actualiza nombre, contacto o contraseña del empleado autenticado",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  nombre: { type: "string" },
                  contacto: { type: "string" },
                  passwordActual: { type: "string" },
                  passwordNueva: { type: "string" },
                },
              },
            },
          },
        },
        responses: {
          200: { description: "Perfil actualizado" },
          400: { description: "Contraseña actual incorrecta o datos inválidos" },
          401: { description: "No autenticado" },
        },
      },
    },
    "/dashboard/resumen": {
      get: {
        tags: ["Dashboard"],
        summary: "Resumen de KPIs operativos, ventas por categoría y top platos",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Métricas operativas" } },
      },
    },
    "/dashboard/export/pedidos": {
      get: {
        tags: ["Dashboard"],
        summary: "Exporta el historial de pedidos en formato CSV (Admin / JefeCocina)",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: "estado", in: "query", schema: { type: "string" } }],
        responses: {
          200: { description: "Archivo CSV UTF-8" },
          403: { description: "Acceso denegado" },
        },
      },
    },
    "/plato": {
      get: {
        tags: ["Platos"],
        summary: "Lista los platos de la carta con sus ingredientes",
        parameters: [
          { name: "categoria", in: "query", schema: { type: "string" } },
          { name: "disponibilidad", in: "query", schema: { type: "boolean" } },
        ],
        responses: { 200: { description: "Lista de platos" } },
      },
      post: {
        tags: ["Platos"],
        summary: "Crea un plato con su receta (JefeCocina / Administrador)",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 201: { description: "Plato creado" } },
      },
    },
    "/plato/{id}": {
      get: {
        tags: ["Platos"],
        summary: "Obtiene un plato por ID",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Plato encontrado" }, 404: { description: "No encontrado" } },
      },
      put: {
        tags: ["Platos"],
        summary: "Actualiza un plato y sus ingredientes",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Plato actualizado" } },
      },
      delete: {
        tags: ["Platos"],
        summary: "Elimina un plato",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Plato eliminado" } },
      },
    },
    "/pedido": {
      get: {
        tags: ["Pedidos"],
        summary: "Lista pedidos con detalles multi-plato, mesa y mesero",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: "estado", in: "query", schema: { type: "string" } }],
        responses: { 200: { description: "Lista de pedidos" } },
      },
      post: {
        tags: ["Pedidos"],
        summary: "Crea un pedido multi-plato calculando el total en el servidor",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["mesaID", "items"],
                properties: {
                  mesaID: { type: "integer", example: 1 },
                  notas: { type: "string" },
                  items: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        platoID: { type: "integer", example: 1 },
                        cantidad: { type: "integer", example: 2 },
                      },
                    },
                  },
                },
              },
            },
          },
        },
        responses: {
          201: { description: "Pedido creado y stock descontado" },
          409: { description: "Stock insuficiente de ingredientes" },
        },
      },
    },
    "/pedido/{id}/estado": {
      patch: {
        tags: ["Pedidos"],
        summary: "Actualiza el estado de un pedido (repone stock si se cancela)",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: {
          200: { description: "Estado actualizado" },
          400: { description: "Transición de estado inválida" },
        },
      },
    },
    "/mesa": {
      get: {
        tags: ["Mesas"],
        summary: "Lista las mesas del restaurante",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de mesas" } },
      },
      post: {
        tags: ["Mesas"],
        summary: "Crea una mesa (Administrador)",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 201: { description: "Mesa creada" } },
      },
    },
    "/mesa/{id}/estado": {
      patch: {
        tags: ["Mesas"],
        summary: "Cambia el estado de una mesa",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }],
        responses: { 200: { description: "Estado actualizado" } },
      },
    },
    "/ingrediente": {
      get: {
        tags: ["Ingredientes"],
        summary: "Lista ingredientes con alerta de bajo stock",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de ingredientes" } },
      },
      post: {
        tags: ["Ingredientes"],
        summary: "Crea un ingrediente",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 201: { description: "Ingrediente creado" } },
      },
    },
    "/inventario": {
      get: {
        tags: ["Inventario"],
        summary: "Lista inventarios con proveedor, responsable e ingredientes",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de inventarios" } },
      },
    },
    "/proveedor": {
      get: {
        tags: ["Proveedores"],
        summary: "Lista proveedores",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de proveedores" } },
      },
    },
    "/empleado/directorio": {
      get: {
        tags: ["Empleados"],
        summary: "Directorio básico de personal para turnos (Admin / JefeCocina)",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de nombres, IDs y roles" } },
      },
    },
    "/empleado": {
      get: {
        tags: ["Empleados"],
        summary: "Lista empleados sin exponer contraseñas (Administrador)",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de empleados" } },
      },
    },
    "/turno": {
      get: {
        tags: ["Turnos"],
        summary: "Lista turnos del equipo",
        security: [{ bearerAuth: [] }, { cookieAuth: [] }],
        responses: { 200: { description: "Lista de turnos" } },
      },
    },
  },
};
