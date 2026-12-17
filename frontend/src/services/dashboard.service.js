import api, { extractErrorMessage } from "./api";

export async function getDashboardResumen() {
  try {
    const { data } = await api.get("/dashboard/resumen");
    return data.data;
  } catch (error) {
    throw new Error(extractErrorMessage(error, "Error al cargar el dashboard"));
  }
}

export async function exportPedidosCsv(params = {}) {
  try {
    const response = await api.get("/dashboard/export/pedidos", {
      params,
      responseType: "blob",
    });
    const blob = new Blob([response.data], { type: "text/csv;charset=utf-8;" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "nexocomanda-pedidos.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    if (error?.response?.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        const parsed = JSON.parse(text);
        const msg =
          (Array.isArray(parsed?.details) && parsed.details.join(" ")) ||
          (typeof parsed?.details === "string" && parsed.details) ||
          parsed?.message;
        if (msg) {
          throw new Error(msg);
        }
      } catch (parseErr) {
        if (parseErr instanceof Error && parseErr.message && parseErr.name !== "SyntaxError") {
          throw parseErr;
        }
      }
    }
    throw new Error(extractErrorMessage(error, "Error al exportar CSV"));
  }
}
