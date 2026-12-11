export function calculateFee(amountCents) {
  return Math.max(200, Math.floor((amountCents * 3 + 50) / 100));
}

export function toCents(amount) {
  if (typeof amount !== 'string' && typeof amount !== 'number') return null;
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(String(amount))) return null;
  const [dollars, cents = ''] = String(amount).split('.');
  const value = Number(dollars) * 100 + Number(cents.padEnd(2, '0'));
  return value >= 1000 && value <= 100000 ? value : null;
}
