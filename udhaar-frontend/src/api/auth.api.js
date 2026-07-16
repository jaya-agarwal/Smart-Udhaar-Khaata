import api from "./axiosInstance";

export async function signup({ name, shopName, phone, password }) {
  const { data } = await api.post("/auth/signup", { name, shopName, phone, password });
  return data; // { token, shopkeeper }
}

export async function login({ phone, password }) {
  const { data } = await api.post("/auth/login", { phone, password });
  return data; // { token, shopkeeper }
}

export async function fetchMe() {
  const { data } = await api.get("/auth/me");
  return data.shopkeeper;
}
