const crypto = require("crypto");
const db = require("../config/db");
const { isValidPhone, normalizePhone, isNonEmptyString } = require("../utils/validators");
const { getCustomerBalance } = require("../services/ledger.service");

function listCustomers(req, res, next) {
  try {
    const rows = db
      .prepare(
        `SELECT * FROM customers WHERE shopkeeper_id = ? ORDER BY created_at DESC`
      )
      .all(req.shopkeeperId);

    const withBalance = rows.map((c) => {
      const lastEntry = db
        .prepare(
          `SELECT created_at FROM ledger_entries WHERE customer_id = ? ORDER BY created_at DESC LIMIT 1`
        )
        .get(c.id);

      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        createdAt: c.created_at,
        balance: getCustomerBalance(c.id),
        lastActivity: lastEntry?.created_at ?? null,
      };
    });

    withBalance.sort((a, b) => (b.lastActivity ?? 0) - (a.lastActivity ?? 0));
    res.json({ customers: withBalance });
  } catch (err) {
    next(err);
  }
}

function createCustomer(req, res, next) {
  try {
    const { name, phone } = req.body;

    if (!isNonEmptyString(name)) {
      return res.status(400).json({ error: "Customer name is required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: "Enter a valid 10-digit phone number" });
    }

    const id = crypto.randomUUID();
    const cleanPhone = normalizePhone(phone);
    const createdAt = Date.now();

    db.prepare(
      `INSERT INTO customers (id, shopkeeper_id, name, phone, created_at)
       VALUES (?, ?, ?, ?, ?)`
    ).run(id, req.shopkeeperId, name.trim(), cleanPhone, createdAt);

    res.status(201).json({
      customer: { id, name: name.trim(), phone: cleanPhone, createdAt, balance: 0 },
    });
  } catch (err) {
    next(err);
  }
}

function getCustomer(req, res, next) {
  try {
    const customer = db
      .prepare(`SELECT * FROM customers WHERE id = ? AND shopkeeper_id = ?`)
      .get(req.params.id, req.shopkeeperId);

    if (!customer) return res.status(404).json({ error: "Customer not found" });

    res.json({
      customer: {
        id: customer.id,
        name: customer.name,
        phone: customer.phone,
        createdAt: customer.created_at,
        balance: getCustomerBalance(customer.id),
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { listCustomers, createCustomer, getCustomer };
