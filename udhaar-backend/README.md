# Udhaar Khata — Backend

Node.js + Express API backed by a real, file-based SQLite database (via `better-sqlite3`) — no external database server to install or configure. Data survives restarts; verified by killing and restarting the server mid-session and confirming customer/ledger rows were still there.

## Run it

```bash
npm install
cp .env.example .env   # edit JWT_SECRET before any real deployment
npm start
```

Server boots on `http://localhost:4000` and creates `data/udhaar.sqlite` automatically on first run — no manual migration step.

## Why SQLite here, not Postgres

For a solo/college-scale project, a single embedded database file is the right tradeoff: zero setup, real SQL, real persistence, real constraints (foreign keys, CHECK constraints on entry type/amount). If you outgrow this (multiple app servers, need for concurrent writers at scale), the migration path is: swap `better-sqlite3` for `pg`, keep the same query shapes (this schema translates directly), point `DB_PATH`-equivalent at a connection string. The service/controller layer doesn't need to change, since raw SQL was used deliberately instead of an ORM tied to one engine.

## Data model

```
shopkeepers      id, name, shop_name, phone (unique), password_hash, created_at
customers        id, shopkeeper_id (FK), name, phone, created_at
ledger_entries   id, customer_id (FK), shopkeeper_id (FK), type (credit|payment), amount, note, created_at
```

`ledger_entries` is **append-only** by convention — the app code never issues UPDATE or DELETE against it. A mistaken entry gets corrected by inserting a new offsetting entry, not by editing history. Balance is always `SUM(credit) - SUM(payment)`, computed on read, never stored as a separate mutable column — so it can never drift out of sync with the entries that actually happened. This is the same design decision the frontend's offline-sync logic depends on.

## API

All routes except `/auth/signup` and `/auth/login` require `Authorization: Bearer <token>`.

| Method | Route | Body | Description |
|---|---|---|---|
| POST | `/auth/signup` | `{ name, shopName, phone, password }` | Create shopkeeper account |
| POST | `/auth/login` | `{ phone, password }` | Get a JWT |
| GET | `/auth/me` | — | Current shopkeeper profile |
| GET | `/customers` | — | List customers with computed balance, sorted by recent activity |
| POST | `/customers` | `{ name, phone }` | Add a customer |
| GET | `/customers/:id` | — | Single customer with balance |
| GET | `/ledger/:customerId` | — | Full entry history + running balance, most recent first |
| POST | `/ledger/:customerId` | `{ type: 'credit'\|'payment', amount, note? }` | Add a ledger entry |

## Quick manual test

```bash
curl -X POST http://localhost:4000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Vinod Sharma","shopName":"Sharma General Store","phone":"9876543210","password":"secret123"}'
# copy the returned token, then:
curl -X POST http://localhost:4000/customers \
  -H "Content-Type: application/json" -H "Authorization: Bearer <token>" \
  -d '{"name":"Ramesh Yadav","phone":"9123456780"}'
```

## Connecting the frontend

The frontend currently writes to local IndexedDB (`src/db/localDb.js`). To point it at this API instead: replace those Dexie calls with `fetch`/`axios` calls to these routes, store the JWT (e.g. in the existing `AuthContext`), and keep the same offline-first pattern by queueing failed writes locally and retrying on reconnect — the `synced` flag design from the frontend maps directly onto "has this entry round-tripped to this backend yet."

## Folder structure

```
src/
├── config/db.js              SQLite connection + schema (CREATE TABLE IF NOT EXISTS)
├── middleware/
│   ├── auth.js                JWT verification
│   └── errorHandler.js         Centralized error responses
├── controllers/                Request/response handling only
├── services/
│   ├── auth.service.js          Password hashing, JWT signing
│   └── ledger.service.js         Balance math — isolated so it's independently testable
├── routes/                      Route → controller wiring
└── utils/validators.js          Input validation helpers
server.js                        Entry point
data/udhaar.sqlite               The actual database file (gitignored)
```
