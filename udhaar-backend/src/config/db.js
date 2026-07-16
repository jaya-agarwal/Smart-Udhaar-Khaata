const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const dataDir = path.join(__dirname, "..", "..", "data");
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = process.env.DB_PATH || path.join(dataDir, "udhaar.sqlite");
const db = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// Schema — created once, on first boot. Real migrations (e.g. via
// node-sqlite-migrations or Prisma) would replace this in a larger app,
// but for this scale, idempotent CREATE TABLE IF NOT EXISTS is enough.
db.exec(`
  CREATE TABLE IF NOT EXISTS shopkeepers (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    shop_name TEXT NOT NULL,
    phone TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS customers (
    id TEXT PRIMARY KEY,
    shopkeeper_id TEXT NOT NULL REFERENCES shopkeepers(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS ledger_entries (
    id TEXT PRIMARY KEY,
    customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    shopkeeper_id TEXT NOT NULL REFERENCES shopkeepers(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('credit', 'payment')),
    amount REAL NOT NULL CHECK (amount > 0),
    note TEXT DEFAULT '',
    created_at INTEGER NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_customers_shopkeeper ON customers(shopkeeper_id);
  CREATE INDEX IF NOT EXISTS idx_entries_customer ON ledger_entries(customer_id);
  CREATE INDEX IF NOT EXISTS idx_entries_shopkeeper ON ledger_entries(shopkeeper_id);
`);

// Ledger entries are append-only by convention: the app layer never issues
// UPDATE/DELETE against this table. Corrections are new entries. This is
// what makes offline-sync-then-merge safe on the frontend side.

module.exports = db;
