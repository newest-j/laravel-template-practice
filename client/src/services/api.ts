import axios, { type InternalAxiosRequestConfig } from "axios";

const API_BASE_URL = "http://localhost:8000/api";
const API_ROOT = "http://localhost:8000"; // root without /api

// Create the axios instance
export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // allow cookies for Sanctum
});

export const rootApi = axios.create({
  baseURL: API_ROOT,
  withCredentials: true,
});

export const initializeCsrf = async () => {
  try {
    await rootApi.get("/sanctum/csrf-cookie");
  } catch (error) {
    console.error("Failed to initialize CSRF token:", error);
  }
};

// Request interceptor to set CSRF token automatically
// Reusable function to attach X-XSRF-TOKEN from cookie
function attachXsrfHeader(config: InternalAxiosRequestConfig) {
  const match = document.cookie.match(/XSRF-TOKEN=([^;]+)/);
  const token = match?.[1];
  if (token) config.headers.set("X-XSRF-TOKEN", decodeURIComponent(token));
  return config;
}

for (const client of [api, rootApi]) {
  client.interceptors.request.use(attachXsrfHeader);
  client.interceptors.response.use(
    (response) => response,
    (error) => {
      console.error("API error:", error.response?.data || error.message);
      return Promise.reject(error);
    },
  );
}
