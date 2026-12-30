# Safar Desk — Travel Agency System (front-end demo)

Pure HTML + CSS + JavaScript. No framework, no server, no build step.

## Run
Double-click `index.html` (or open it in any modern browser).

## What is inside
- 28 modules, each with Create, Read (list + search + filter + sort + pagination + detail), Update and Delete.
- Audit log is automatic and read-only.
- Invoices, receipts, refunds, supplier payments, expenses, subscriptions and subscription payments are never erased — they are Cancelled/Reversed with a required reason.
- Booking balance rule: balance = price − payments (non-cancelled receipts).
- Dashboard KPIs computed live from stored data; printable per-module reports; JSON export/import in Settings.
- Public pages: Home, About, Features, Services, Contact, Pricing. SaaS demo: sign up, login with role switcher, super admin panel.
- Demo only: no real passwords or card data are collected; all data lives in localStorage under the key `tas_db_v1`.

## Files
- `index.html` — page shell
- `css/style.css` — design tokens + all styles
- `js/data.js` — the only file touching localStorage (swap for an API later)
- `js/seed.js` — sample data
- `js/modules.js` — field definitions for every module
- `js/crud.js` — the generic CRUD engine
- `js/app.js` — router, layout, dashboard, public and SaaS pages