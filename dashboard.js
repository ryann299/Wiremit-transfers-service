import { calculateFee, toCents } from './fees.js';

const customer = document.querySelector('#customer');
const recipient = document.querySelector('#recipient');
const amount = document.querySelector('#amount');
const status = document.querySelector('#status');
const form = document.querySelector('#transfer');
const send = document.querySelector('#send');
const rejectedTransfer = document.querySelector('#rejected-transfer');
const rejectedDetails = document.querySelector('#rejected-details');
const rejectedReason = document.querySelector('#rejected-reason');
const rows = document.querySelector('#rows');
const activity = document.querySelector('#activity');
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
let busy = false;

async function api(path, method = 'GET', body) {
  const response = await fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error);
    error.status = response.status;
    throw error;
  }
  return data;
}

function show(message, error = false) {
  activity.textContent = message;
  activity.classList.toggle('error', error);
}

function quote() {
  const cents = toCents(amount.value);
  const fee = cents === null ? null : calculateFee(cents);
  document.querySelector('#fee').textContent = fee === null ? '—' : money.format(fee / 100);
  document.querySelector('#total').textContent = fee === null ? '—' : money.format((cents + fee) / 100);
}

async function loadHistory() {
  const filter = status.value ? '?status=' + status.value : '';
  const transfers = await api('/customers/' + customer.value + '/transfers' + filter);
  rows.replaceChildren();
  if (!transfers.length) {
    const cell = rows.insertRow().insertCell();
    cell.colSpan = 4;
    cell.textContent = 'No transfers match this view.';
    return;
  }
  for (const transfer of transfers) {
    const row = rows.insertRow();
    const person = row.insertCell();
    person.textContent = transfer.recipient;
    const date = document.createElement('small');
    date.textContent = new Date(transfer.createdAt).toLocaleDateString('en-ZW', {
      year: 'numeric', month: 'short', day: 'numeric', timeZone: 'Africa/Harare',
    });
    person.append(date);
    row.insertCell().textContent = money.format(transfer.amount);
    const badge = document.createElement('span');
    badge.className = 'badge ' + transfer.status.toLowerCase();
    badge.textContent = transfer.status;
    row.insertCell().append(badge);
    const action = row.insertCell();
    if (transfer.status === 'PENDING') {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cancel';
      button.textContent = 'Cancel';
      button.setAttribute('aria-label', 'Cancel transfer ' + transfer.id);
      button.onclick = () => run(async () => {
        await api('/transfers/' + transfer.id + '/cancel', 'PATCH');
        await loadHistory();
        show('Transfer #' + transfer.id + ' cancelled.');
      });
      action.append(button);
    }
  }
}

async function loadCustomer() {
  rows.replaceChildren();
  recipient.replaceChildren();
  const recipients = await api('/customers/' + customer.value + '/recipients');
  recipient.replaceChildren(new Option('Choose a recipient', ''));
  for (const person of recipients) recipient.add(new Option(person.name, person.id));
  await loadHistory();
}

async function run(action) {
  if (busy) return;
  busy = true;
  show('');
  customer.disabled = status.disabled = send.disabled = true;
  try {
    await action();
  } catch (error) {
    show(error.message, true);
  } finally {
    customer.disabled = status.disabled = false;
    send.disabled = recipient.options.length < 2;
    busy = false;
  }
}

amount.addEventListener('input', quote);
customer.addEventListener('change', () => {
  rejectedTransfer.hidden = true;
  run(loadCustomer);
});
status.addEventListener('change', () => run(loadHistory));
form.addEventListener('submit', event => {
  event.preventDefault();
  run(async () => {
    rejectedTransfer.hidden = true;
    const attemptedAmount = amount.value.trim();
    const attemptedRecipient = recipient.selectedOptions[0].textContent;
    let transfer;
    try {
      transfer = await api('/transfers', 'POST', {
        customerId: Number(customer.value),
        recipientId: Number(recipient.value),
        amount: attemptedAmount,
      });
    } catch (error) {
      if (error.status !== 400) throw error;
      rejectedDetails.textContent = attemptedRecipient + ' · USD ' + attemptedAmount;
      rejectedReason.textContent = error.message;
      rejectedTransfer.hidden = false;
      return;
    }
    amount.value = '';
    quote();
    status.value = '';
    await loadHistory();
    show('Transfer #' + transfer.id + ' created.');
  });
});

run(async () => {
  for (const person of await api('/customers')) customer.add(new Option(person.name, person.id));
  await loadCustomer();
});
