const db = require("../config/db");

function getCustomerEntries(customerId) {
  return db
    .prepare(
      `SELECT * FROM ledger_entries WHERE customer_id = ? ORDER BY created_at ASC`
    )
    .all(customerId);
}

// Balance = sum(credits) - sum(payments). Computed on read, never stored
// as a separate mutable column, so it can never drift from the entries
// that actually happened.
function calculateBalance(entries) {
  return entries.reduce(
    (sum, e) => sum + (e.type === "credit" ? e.amount : -e.amount),
    0
  );
}

function withRunningBalance(entries) {
  let running = 0;
  return entries.map((e) => {
    running += e.type === "credit" ? e.amount : -e.amount;
    return { ...e, runningBalance: Math.round(running * 100) / 100 };
  });
}

function getCustomerBalance(customerId) {
  const entries = getCustomerEntries(customerId);
  return calculateBalance(entries);
}

function getShopkeeperTotalDue(shopkeeperId) {
  const rows = db
    .prepare(
      `SELECT type, amount FROM ledger_entries WHERE shopkeeper_id = ?`
    )
    .all(shopkeeperId);

  // Total due = sum of each customer's positive balance only (a customer
  // in credit/advance doesn't offset another customer's due).
  const byCustomer = db
    .prepare(`SELECT DISTINCT customer_id FROM ledger_entries WHERE shopkeeper_id = ?`)
    .all(shopkeeperId);

  let totalDue = 0;
  for (const { customer_id } of byCustomer) {
    const bal = getCustomerBalance(customer_id);
    if (bal > 0) totalDue += bal;
  }
  return Math.round(totalDue * 100) / 100;
}

module.exports = {
  getCustomerEntries,
  calculateBalance,
  withRunningBalance,
  getCustomerBalance,
  getShopkeeperTotalDue,
};
