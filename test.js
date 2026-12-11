import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { calculateFee } from './fees.js';
import { openDatabase } from './database.js';
import { makeServer } from './server.js';

test('fee applies the minimum, rate and half-cent rounding', () => {
  const cases = [[1000, 200], [5000, 200], [6667, 200], [10000, 300], [100000, 3000], [7550, 227]];
  for (const [amount, expected] of cases) assert.equal(calculateFee(amount), expected);
});

const db = openDatabase(':memory:');
const server = makeServer(db);
let url;
before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  url = 'http://127.0.0.1:' + server.address().port;
});
after(async () => {
  await new Promise(resolve => server.close(resolve));
  db.close();
});

function post(amount, recipientId = 1) {
  return fetch(url + '/transfers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ customerId: 1, recipientId, amount }),
  });
}

test('health checks the database', async () => {
  const response = await fetch(url + '/health');
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('create, look up, cancel and filter a transfer', async () => {
  const created = await post('75.50');
  assert.equal(created.status, 201);
  const result = await created.json();
  assert.equal(result.fee, 2.27);
  assert.equal(result.total, 77.77);
  assert.equal(result.status, 'PENDING');
  const path = url + '/transfers/' + result.id;
  assert.deepEqual(await (await fetch(path)).json(), result);
  const cancelled = await fetch(path + '/cancel', { method: 'PATCH' });
  assert.equal(cancelled.status, 200);
  assert.equal((await cancelled.json()).status, 'CANCELLED');
  assert.equal((await fetch(path + '/cancel', { method: 'PATCH' })).status, 409);
  const list = await (await fetch(url + '/customers/1/transfers?status=CANCELLED')).json();
  assert.equal(list[0].id, result.id);
  assert.ok(list.every(transfer => transfer.status === 'CANCELLED'));
});

test('reject amounts outside the range, fractional cents and another customer’s recipient', async () => {
  for (const args of [[9.99], [1000.01], ['25.123'], [25, 3]]) {
    const response = await post(...args);
    assert.equal(response.status, 400);
    assert.ok((await response.json()).error);
  }
});
