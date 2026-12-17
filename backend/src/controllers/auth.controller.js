"use strict";
import { loginService, updateMeService } from "../services/auth.service.js";
import { COOKIE_SECURE } from "../config/configEnv.js";
import {
  handleErrorClient,
  handleErrorServer,
  handleSuccess,
} from "../handlers/responseHandlers.js";

const cookieOptions = {
  httpOnly: true,
  secure: COOKIE_SECURE,
  sameSite: "lax",
  maxAge: 3 * 24 * 60 * 60 * 1000,
  path: "/",
};

export async function login(req, res) {
  try {
    const [result, error] = await loginService(req.body);
    if (error) {
      return handleErrorClient(res, error.status || 401, error.message);
    }

    res.cookie("jwt", result.token, cookieOptions);
    return handleSuccess(res, 200, "Inicio de sesión exitoso", {
      token: result.token,
      user: result.user,
    });
  } catch (error) {
    console.error("Error en login:", error);
    return handleErrorServer(res, 500, "Error interno del servidor");
  }
}

export async function logout(_req, res) {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      secure: COOKIE_SECURE,
      sameSite: "lax",
      path: "/",
    });
    return handleSuccess(res, 200, "Sesión cerrada exitosamente");
  } catch (error) {
    console.error("Error en logout:", error);
    return handleErrorServer(res, 500, "Error interno del servidor");
  }
}

export async function me(req, res) {
  try {
    return handleSuccess(res, 200, "Sesión activa", {
      user: {
        empleadoID: req.empleado.empleadoID,
        nombre: req.empleado.nombre,
        email: req.empleado.email,
        rol: req.empleado.rol,
        contacto: req.empleado.contacto,
      },
    });
  } catch (error) {
    console.error("Error en me:", error);
    return handleErrorServer(res, 500, "Error interno del servidor");
  }
}

export async function updateMe(req, res) {
  try {
    const [user, error] = await updateMeService(
      req.empleado.empleadoID,
      req.body,
    );
    if (error) {
      return handleErrorClient(res, error.status || 400, error.message);
    }
    return handleSuccess(res, 200, "Perfil actualizado correctamente", {
      user,
    });
  } catch (error) {
    console.error("Error en updateMe:", error);
    return handleErrorServer(res, 500, "Error interno del servidor");
  }
}
