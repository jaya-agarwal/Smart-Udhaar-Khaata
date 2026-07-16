import api from "./axiosInstance";

export async function listCustomers() {
  const { data } = await api.get("/customers");
  return data.customers;
}

export async function createCustomer({ name, phone }) {
  const { data } = await api.post("/customers", { name, phone });
  return data.customer;
}

export async function getCustomer(id) {
  const { data } = await api.get(`/customers/${id}`);
  return data.customer;
}
