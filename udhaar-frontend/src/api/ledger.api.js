import api from "./axiosInstance";

function normalizeEntry(e) {
  return {
    id: e.id,
    customerId: e.customer_id ?? e.customerId,
    type: e.type,
    amount: e.amount,
    note: e.note,
    createdAt: e.created_at ?? e.createdAt,
    runningBalance: e.runningBalance,
    synced: true, // anything returned by the API has already round-tripped
  };
}

export async function getLedger(customerId) {
  const { data } = await api.get(`/ledger/${customerId}`);
  return {
    customer: data.customer,
    balance: data.balance,
    entries: data.entries.map(normalizeEntry),
  };
}

export async function addEntry(customerId, { type, amount, note }) {
  const { data } = await api.post(`/ledger/${customerId}`, { type, amount, note });
  return { entry: normalizeEntry(data.entry), balance: data.balance };
}
