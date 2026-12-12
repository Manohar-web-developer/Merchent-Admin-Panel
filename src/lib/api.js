import axios from "axios";
import Cookies from "js-cookie";

// Shared axios instance — base URL + auth token on every request
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/admin/",
});

api.interceptors.request.use((config) => {
  const token = Cookies.get("user_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && import.meta.env.VITE_DISABLE_AUTH !== "true") {
      Cookies.remove("user_token");
      if (window.location.pathname !== "/login") window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export const apiError = (err, fallback = "Something went wrong") =>
  err?.response?.data?.message || fallback;

// Root of the backend (for /uploads/... images)
export const SERVER_URL = (import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/admin/").replace(
  /\/api\/admin\/?$/,
  "/"
);

export default api;
