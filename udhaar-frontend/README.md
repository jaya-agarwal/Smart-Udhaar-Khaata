# Khata — Digital Udhaar Ledger (Frontend)

A responsive, offline-first frontend for a shopkeeper's credit ledger app. Built as a real-world problem-solving project, not a CRUD template — see design notes below.

## Stack

- React + Vite
- Tailwind CSS v4 (design tokens in `src/index.css`)
- Dexie.js (IndexedDB) — local-first storage, works fully offline
- React Router

## Run it

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`. Comes pre-seeded with sample customers/entries on first load so you can demo immediately — no backend required.

## Build

```bash
npm run build
npm run preview
```

## What's implemented

- Shopkeeper "login" (local profile, no backend yet — see below)
- Add / search customers
- Add ledger entries (udhaar / payment) with running balance calculated on read, never stored as a mutable field
- WhatsApp reminder via pre-filled `wa.me` link (no API approval needed for a demo)
- Fully offline — all data lives in IndexedDB on-device; an "Offline" badge appears when disconnected
- Responsive: mobile-first with a bottom-sheet form pattern that becomes a centered modal on tablet/desktop; content is a fixed-width column on larger screens instead of stretching edge-to-edge

## What's intentionally missing (next steps)

- Real backend/API — currently all data is local-only (Dexie/IndexedDB). The `src/db/localDb.js` functions are structured so swapping in real API calls later is a drop-in replacement, not a rewrite.
- Sync engine for reconciling local entries once a backend exists (entries already carry a `synced` flag for this).
- Proper auth (JWT) — login currently just stores a shopkeeper profile in localStorage.

## Design notes

Palette and type are pulled from the actual object this app replaces — a bahi khata (bound ledger register): maroon cover color as primary, ink-blue and green for the two entry types (mirroring how shopkeepers already color-code credit vs payment by hand), ivory paper background. Ledger rows carry a stitched left-margin bar as the signature visual element, so the UI reads as a digitized version of the object the user already trusts, not a generic dashboard.

## Folder structure

```
src/
├── components/
│   ├── common/       Button, Field, Sheet, Loader, EmptyState
│   ├── layout/        AppShell, Header, RequireAuth
│   ├── customer/       CustomerCard, AddCustomerForm
│   └── ledger/          LedgerEntryRow, AddEntryForm, WhatsAppReminderButton
├── context/          AuthContext
├── db/                localDb.js (Dexie setup + all data operations)
├── hooks/             useOnlineStatus
├── pages/             LoginPage, CustomerListPage, CustomerLedgerPage
└── utils/              format.js (currency/date formatting)
```
