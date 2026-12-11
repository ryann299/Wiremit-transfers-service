import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { openDatabase } from './database.js';
import { readReports } from './report-data.js';
import { calculateFee, toCents } from './fees.js';

const statuses = ['PENDING', 'PAID', 'FAILED', 'CANCELLED'];
const files = {
  '/': ['index.html', 'text/html'],
  '/style.css': ['style.css', 'text/css'],
  '/dashboard.js': ['dashboard.js', 'text/javascript'],
  '/fees.js': ['fees.js', 'text/javascript'],
};
const transferQuery = `SELECT t.id, t.customer_id AS customerId, t.recipient_id AS recipientId,
  r.name AS recipient, t.amount_cents / 100.0 AS amount, t.fee_cents / 100.0 AS fee,
  t.total_cents / 100.0 AS total, t.status, t.created_at AS createdAt
  FROM transfers t JOIN recipients r ON r.id = t.recipient_id`;

async function readBody(request) {
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 4096) return null;
  }
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
}

export function makeServer(db) {
  const find = db.prepare(transferQuery + ' WHERE t.id = ?');
  return createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url, 'http://localhost');
    const send = (status, body) => {
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify(body));
    };
    try {
      if (req.method === 'GET' && Object.hasOwn(files, pathname)) {
        const [file, type] = files[pathname];
        res.writeHead(200, { 'Content-Type': type + '; charset=utf-8' });
        return res.end(readFileSync(new URL(file, import.meta.url)));
      }
      if (req.method === 'GET' && pathname === '/reports') {
        return send(200, readReports(db));
      }
      if (req.method === 'GET' && pathname === '/health') {
        db.prepare('SELECT id FROM customers LIMIT 1').get();
        return send(200, { status: 'ok' });
      }
      if (req.method === 'GET' && pathname === '/customers') {
        return send(200, db.prepare('SELECT * FROM customers ORDER BY id').all());
      }
      if (req.method === 'POST' && pathname === '/transfers') {
        const body = await readBody(req);
        const { customerId, recipientId, amount } = body || {};
        const cents = toCents(amount);
        if (cents === null) return send(400, { error: 'Enter USD 10 to USD 1,000 with up to two decimal places.' });
        if (!Number.isSafeInteger(customerId) || !db.prepare('SELECT id FROM customers WHERE id = ?').get(customerId)) {
          return send(400, { error: 'Choose an existing customer.' });
        }
        if (!Number.isSafeInteger(recipientId) || !db.prepare('SELECT id FROM recipients WHERE id = ? AND customer_id = ?').get(recipientId, customerId)) {
          return send(400, { error: 'Choose a saved recipient for this customer.' });
        }
        const fee = calculateFee(cents);
        const result = db.prepare(`INSERT INTO transfers
          (customer_id, recipient_id, amount_cents, fee_cents, total_cents)
          VALUES (?, ?, ?, ?, ?)`).run(customerId, recipientId, cents, fee, cents + fee);
        return send(201, find.get(result.lastInsertRowid));
      }
      const customerRoute = pathname.match(/^\/customers\/(\d+)\/(recipients|transfers)$/);
      if (req.method === 'GET' && customerRoute) {
        const [, id, resource] = customerRoute;
        if (!db.prepare('SELECT id FROM customers WHERE id = ?').get(id)) {
          return send(404, { error: 'Customer not found.' });
        }
        if (resource === 'recipients') {
          return send(200, db.prepare('SELECT id, name FROM recipients WHERE customer_id = ? ORDER BY name').all(id));
        }
        const status = searchParams.get('status');
        if (status !== null && !statuses.includes(status)) return send(400, { error: 'Invalid transfer status.' });
        return send(200, db.prepare(transferQuery + `
          WHERE t.customer_id = ? AND (? IS NULL OR t.status = ?)
          ORDER BY t.created_at DESC, t.id DESC`).all(id, status, status));
      }
      const transferRoute = pathname.match(/^\/transfers\/(\d+)(\/cancel)?$/);
      if (transferRoute) {
        const [, id, cancel] = transferRoute;
        if (!cancel && req.method === 'GET') {
          const transfer = find.get(id);
          return transfer ? send(200, transfer) : send(404, { error: 'Transfer not found.' });
        }
        if (cancel && req.method === 'PATCH') {
          const update = db.prepare("UPDATE transfers SET status = 'CANCELLED' WHERE id = ? AND status = 'PENDING'").run(id);
          const transfer = find.get(id);
          if (!transfer) return send(404, { error: 'Transfer not found.' });
          if (!update.changes) return send(409, { error: 'Only pending transfers can be cancelled.' });
          return send(200, transfer);
        }
      }
      return send(404, { error: 'Route not found.' });
    } catch (error) {
      console.error(error);
      return send(pathname === '/health' ? 503 : 500, { error: 'Service temporarily unavailable.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // The launcher’s input pipe closes when Visual Studio stops the session.
  if (process.env.WIREMIT_VISUAL_STUDIO === '1') {
    process.stdin.on('end', () => process.exit(0));
    process.stdin.resume();
  }
  const port = Number(process.env.PORT || 3000);
  makeServer(openDatabase()).listen(port, process.env.HOST || '127.0.0.1', () => {
    console.log('Wiremit dashboard: http://localhost:' + port);
  });
}

