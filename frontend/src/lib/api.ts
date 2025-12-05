import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    localStorage.setItem("arkangel_token", token);
  } else {
    delete api.defaults.headers.common["Authorization"];
    localStorage.removeItem("arkangel_token");
  }
}

export function getAuthToken() {
  return localStorage.getItem("arkangel_token");
}

// Interceptor para manter token atualizado
api.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token && config.headers) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});
