import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isAuthProbe = url.includes("/auth/login") || url.includes("/auth/me");
    if (status === 401 && !isAuthProbe && typeof unauthorizedHandler === "function") {
      unauthorizedHandler();
    }
    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = "Ocurrió un error inesperado") {
  const resData = error?.response?.data;
  if (Array.isArray(resData?.details) && resData.details.length > 0) {
    return resData.details.join(" ");
  }
  if (typeof resData?.details === "string" && resData.details) {
    return resData.details;
  }
  return resData?.message || error?.message || fallback;
}

export default api;
