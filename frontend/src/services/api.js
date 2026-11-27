import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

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
