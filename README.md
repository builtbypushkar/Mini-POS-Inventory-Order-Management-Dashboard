# Mini-POS — Inventory & Order Management Dashboard

A full-stack Point-of-Sale (POS) and inventory tracking web app built with **React (Vite)**, **Node.js (Express)**, and **MySQL**. It demonstrates normalized relational database design, concurrency-safe ACID transactions, and asynchronous real-time UI updates.

## Key Features
- **Live Product Search & Filtering:** Debounced search by product name or SKU with `AbortController` request cancellation and category filters.
- **Dynamic Cart & Server-Side Pricing:** Real-time item quantities and totals in React, with authoritative price and stock validation enforced on the server.
- **ACID-Compliant Checkout:** Uses dedicated MySQL connections, `SELECT ... FOR UPDATE` row locking, `COMMIT`, and `ROLLBACK` to prevent overselling and ensure all-or-nothing stock deduction.
- **Transactional Order Cancellation:** Cancels completed orders and atomically restores product stock in a sorted lock order to prevent deadlocks and double-restocking.
- **Real-Time Low-Stock Alerts:** Automatically surfaces items at or below their `reorder_level` after every checkout or cancellation without page reloads.
- **Printable Tax Invoices:** Generates itemized invoices via a single 4-table `INNER JOIN` query, formatted with GST breakdown and `@media print` A4/PDF support.

## Tech Stack
- **Frontend:** React, Vite, CSS3 (Dark Mode UI + Print Stylesheet)
- **Backend:** Node.js, Express, `mysql2` (Connection Pooling), `dotenv`, `cors`
- **Database:** MySQL (InnoDB, `DECIMAL(10,2)` precision, `CHECK` constraints, Foreign Keys)
- **Dev Tooling:** `concurrently`, `node --watch`
