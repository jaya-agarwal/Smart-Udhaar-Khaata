const crypto = require("crypto");
const db = require("../config/db");
const { isPositiveAmount } = require("../utils/validators");
const {
  getCustomerEntries,
  withRunningBalance,
  getCustomerBalance,
} = require("../services/ledger.service");

function getLedger(req, res, next) {
  try {
    const { customerId } = req.params;

    const customer = db
      .prepare(`SELECT * FROM customers WHERE id = ? AND shopkeeper_id = ?`)
      .get(customerId, req.shopkeeperId);

    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const entries = getCustomerEntries(customerId);
    const withRunning = withRunningBalance(entries).reverse(); // most recent first

    res.json({
      customer: { id: customer.id, name: customer.name, phone: customer.phone },
      balance: getCustomerBalance(customerId),
      entries: withRunning,
    });
  } catch (err) {
    next(err);
  }
}

function addEntry(req, res, next) {
  try {
    const { customerId } = req.params;
    const { type, amount, note } = req.body;

    if (!["credit", "payment"].includes(type)) {
      return res.status(400).json({ error: "Type must be 'credit' or 'payment'" });
    }
    if (!isPositiveAmount(amount)) {
      return res.status(400).json({ error: "Amount must be greater than 0" });
    }

    const customer = db
      .prepare(`SELECT id FROM customers WHERE id = ? AND shopkeeper_id = ?`)
      .get(customerId, req.shopkeeperId);
    if (!customer) return res.status(404).json({ error: "Customer not found" });

    const id = crypto.randomUUID();
    const createdAt = Date.now();

    // Append-only insert — no UPDATE/DELETE ever issued against this table.
    // Corrections are handled by inserting a new offsetting entry.
    db.prepare(
      `INSERT INTO ledger_entries (id, customer_id, shopkeeper_id, type, amount, note, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(id, customerId, req.shopkeeperId, type, Number(amount), (note || "").trim(), createdAt);

    res.status(201).json({
      entry: { id, customerId, type, amount: Number(amount), note: (note || "").trim(), createdAt },
      balance: getCustomerBalance(customerId),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLedger, addEntry };
