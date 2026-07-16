function isValidPhone(phone) {
  return /^\d{10}$/.test(String(phone || "").replace(/\D/g, ""));
}

function normalizePhone(phone) {
  return String(phone).replace(/\D/g, "").slice(-10);
}

function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

function isPositiveAmount(v) {
  const n = Number(v);
  return !Number.isNaN(n) && n > 0;
}

module.exports = {
  isValidPhone,
  normalizePhone,
  isNonEmptyString,
  isPositiveAmount,
};
