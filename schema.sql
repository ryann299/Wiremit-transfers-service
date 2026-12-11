-- Store USD as integer cents.
CREATE TABLE customers (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL
);
CREATE TABLE recipients (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  name TEXT NOT NULL,
  UNIQUE (customer_id, id)
);
CREATE TABLE transfers (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  recipient_id INTEGER NOT NULL,
  amount_cents INTEGER NOT NULL CHECK (amount_cents BETWEEN 1000 AND 100000),
  fee_cents INTEGER NOT NULL CHECK (fee_cents = MAX(200, (amount_cents * 3 + 50) / 100)),
  total_cents INTEGER NOT NULL CHECK (total_cents = amount_cents + fee_cents),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING','PAID','FAILED','CANCELLED')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  FOREIGN KEY (customer_id, recipient_id) REFERENCES recipients(customer_id, id)
) STRICT;
CREATE INDEX transfers_by_customer ON transfers(customer_id, created_at DESC);
CREATE INDEX transfers_by_status ON transfers(status, created_at);
