import axios from "axios";

const TOKEN_KEY = "udhaar_token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000",
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    // Session expired / invalid token — force back to login.
    if (err.response?.status === 401) {
      clearToken();
      localStorage.removeItem("udhaar_shopkeeper");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;
