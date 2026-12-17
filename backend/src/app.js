"use strict";
import fs from "fs";
import path from "path";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import swaggerUi from "swagger-ui-express";
import {
  CORS_ORIGIN,
  FRONTEND_DIST_DIR,
  NODE_ENV,
  RENDER_EXTERNAL_URL,
  SERVE_FRONTEND,
} from "./config/configEnv.js";
import { BRAND } from "./config/brand.js";
import { swaggerSpec } from "./config/swagger.js";
import indexRoutes from "./routes/index.routes.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "./handlers/responseHandlers.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.set("trust proxy", 1);
  const helmetDefault = helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", "data:", "blob:"],
        fontSrc: ["'self'", "data:"],
        connectSrc: ["'self'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        frameAncestors: ["'none'"],
      },
    },
  });
  const helmetDocs = helmet({ contentSecurityPolicy: false });
  app.use((req, res, next) => {
    if (req.path === "/api/docs" || req.path.startsWith("/api/docs/")) {
      return helmetDocs(req, res, next);
    }
    return helmetDefault(req, res, next);
  });

  if (NODE_ENV !== "test") {
    app.use(morgan("dev"));
  }

  const allowedOrigins = [...CORS_ORIGIN.split(","), RENDER_EXTERNAL_URL]
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const host = req.get("host");
      const sameOrigin = host ? `${req.protocol}://${host}` : null;

      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        (sameOrigin && origin === sameOrigin)
      ) {
        return callback(null, { origin: true, credentials: true });
      }
      return callback(new Error("Origen no permitido por CORS"));
    }),
  );

  app.use(express.urlencoded({ extended: true, limit: "1mb" }));
  app.use(express.json({ limit: "1mb" }));
  app.use(cookieParser());

  if (NODE_ENV !== "test") {
    const loginLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 20,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        status: "Client error",
        message:
          "Demasiados intentos de inicio de sesión, intenta nuevamente en unos minutos.",
      },
    });
    const authLimiter = rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        status: "Client error",
        message: "Demasiados intentos, intenta nuevamente en unos minutos.",
      },
    });
    app.use("/api/auth/login", loginLimiter);
    app.use("/api/auth", authLimiter);
  }

  app.get("/api/health", (_req, res) => {
    return handleSuccess(res, 200, "API operativa", {
      service: BRAND.name,
      environment: NODE_ENV,
      uptime: Number(process.uptime().toFixed(2)),
    });
  });

  app.get("/api/docs.json", (_req, res) => res.json(swaggerSpec));
  app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

  app.use("/api", indexRoutes);

  const frontendIndexPath = path.join(FRONTEND_DIST_DIR, "index.html");
  if (SERVE_FRONTEND && fs.existsSync(frontendIndexPath)) {
    app.use(
      express.static(FRONTEND_DIST_DIR, {
        setHeaders(res, filePath) {
          if (path.basename(filePath) === "index.html") {
            res.setHeader("Cache-Control", "no-cache");
          } else if (filePath.includes(`${path.sep}assets${path.sep}`)) {
            res.setHeader(
              "Cache-Control",
              "public, max-age=31536000, immutable",
            );
          } else {
            res.setHeader("Cache-Control", "public, max-age=3600");
          }
        },
      }),
    );
    app.get("*", (req, res, next) => {
      if (req.path === "/api" || req.path.startsWith("/api/")) {
        return next();
      }
      res.setHeader("Cache-Control", "no-cache");
      return res.sendFile(frontendIndexPath);
    });
  }

  app.use((_req, res) => {
    return handleErrorClient(res, 404, "Recurso no encontrado");
  });

  app.use((err, _req, res, _next) => {
    if (err.message === "Origen no permitido por CORS") {
      return handleErrorClient(res, 403, err.message);
    }
    console.error("Error no controlado:", err);
    return handleErrorServer(res, 500, "Error interno del servidor");
  });

  return app;
}
