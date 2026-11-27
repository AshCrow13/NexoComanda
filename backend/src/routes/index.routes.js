"use strict";
import { Router } from "express";
import authRoutes from "./auth.routes.js";
import dashboardRoutes from "./dashboard.routes.js";
import empleadoRoutes from "./empleado.routes.js";
import mesaRoutes from "./mesa.routes.js";
import platoRoutes from "./plato.routes.js";
import pedidoRoutes from "./pedido.routes.js";
import ingredienteRoutes from "./ingrediente.routes.js";
import inventarioRoutes from "./inventario.routes.js";
import proveedorRoutes from "./proveedor.routes.js";
import turnoRoutes from "./turno.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/empleado", empleadoRoutes);
router.use("/mesa", mesaRoutes);
router.use("/plato", platoRoutes);
router.use("/pedido", pedidoRoutes);
router.use("/ingrediente", ingredienteRoutes);
router.use("/inventario", inventarioRoutes);
router.use("/proveedor", proveedorRoutes);
router.use("/turno", turnoRoutes);

export default router;
