import api, { extractErrorMessage } from "./api";

export async function getDashboardResumen() {
  try {
    const { data } = await api.get("/dashboard/resumen");
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al cargar el dashboard"));
  }
}
