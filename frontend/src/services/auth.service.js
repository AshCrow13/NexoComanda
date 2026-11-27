import api, { extractErrorMessage } from "./api";

export async function loginRequest(credentials) {
  try {
    const { data } = await api.post("/auth/login", credentials);
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "No se pudo iniciar sesión"));
  }
}

export async function logoutRequest() {
  try {
    await api.post("/auth/logout");
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al cerrar sesión"));
  }
}

export async function getMeRequest() {
  const { data } = await api.get("/auth/me");
  return data.data.user;
}
