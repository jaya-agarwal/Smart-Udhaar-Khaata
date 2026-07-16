const crypto = require("crypto");
const db = require("../config/db");
const { hashPassword, comparePassword, signToken } = require("../services/auth.service");
const { isValidPhone, normalizePhone, isNonEmptyString } = require("../utils/validators");

async function signup(req, res, next) {
  try {
    const { name, shopName, phone, password } = req.body;

    if (!isNonEmptyString(name) || !isNonEmptyString(shopName)) {
      return res.status(400).json({ error: "Name and shop name are required" });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: "Enter a valid 10-digit phone number" });
    }
    if (!isNonEmptyString(password) || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }

    const cleanPhone = normalizePhone(phone);
    const existing = db
      .prepare(`SELECT id FROM shopkeepers WHERE phone = ?`)
      .get(cleanPhone);
    if (existing) {
      return res.status(409).json({ error: "This phone number is already registered" });
    }

    const id = crypto.randomUUID();
    const passwordHash = await hashPassword(password);

    db.prepare(
      `INSERT INTO shopkeepers (id, name, shop_name, phone, password_hash, created_at)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(id, name.trim(), shopName.trim(), cleanPhone, passwordHash, Date.now());

    const shopkeeper = { id, name, shopName, phone: cleanPhone };
    const token = signToken(shopkeeper);

    res.status(201).json({ token, shopkeeper });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { phone, password } = req.body;

    if (!isValidPhone(phone) || !isNonEmptyString(password)) {
      return res.status(400).json({ error: "Phone and password are required" });
    }

    const cleanPhone = normalizePhone(phone);
    const row = db
      .prepare(`SELECT * FROM shopkeepers WHERE phone = ?`)
      .get(cleanPhone);

    if (!row) {
      return res.status(401).json({ error: "Invalid phone or password" });
    }

    const valid = await comparePassword(password, row.password_hash);
    if (!valid) {
      return res.status(401).json({ error: "Invalid phone or password" });
    }

    const shopkeeper = {
      id: row.id,
      name: row.name,
      shopName: row.shop_name,
      phone: row.phone,
    };
    const token = signToken(shopkeeper);

    res.json({ token, shopkeeper });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const row = db
      .prepare(`SELECT id, name, shop_name, phone FROM shopkeepers WHERE id = ?`)
      .get(req.shopkeeperId);
    if (!row) return res.status(404).json({ error: "Shopkeeper not found" });

    res.json({
      shopkeeper: {
        id: row.id,
        name: row.name,
        shopName: row.shop_name,
        phone: row.phone,
      },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { signup, login, me };
