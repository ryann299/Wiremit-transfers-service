# Task 1 — Database

SQLite stores demo data in `data/wiremit.db`. On first startup, [database.js](../../database.js) runs [schema.sql](../../schema.sql) and [seed.sql](../../seed.sql) together.

The three tables are `customers`, `recipients`, and `transfers`. Amounts are stored in integer cents. A composite foreign key ties each transfer recipient to the correct customer. Constraints enforce the amount, fee, total, and four allowed statuses.

The seed creates 3 customers, 4 recipients, and 10 transfers. Run `npm run reports` from the project root to run [queries.sql](../../queries.sql). It shows pending transfers older than an hour, amounts and fees for the current Harare month by customer, and customers who have never sent a transfer. The monthly report includes all statuses. Open the SQLite file read-only to inspect the rows.
