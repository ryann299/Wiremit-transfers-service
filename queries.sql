-- Pending transfers older than one hour
SELECT t.id, c.name AS customer, r.name AS recipient, t.created_at
FROM transfers t
JOIN customers c ON c.id = t.customer_id
JOIN recipients r ON r.id = t.recipient_id
WHERE t.status = 'PENDING' AND t.created_at < strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 hour')
ORDER BY t.created_at;

-- Current Harare calendar month, all statuses
SELECT c.name AS customer, COALESCE(SUM(t.amount_cents),0)/100.0 AS amount_usd,
       COALESCE(SUM(t.fee_cents),0)/100.0 AS fees_usd
FROM customers c
LEFT JOIN transfers t ON t.customer_id = c.id
  AND strftime('%Y-%m',t.created_at,'+2 hours') = strftime('%Y-%m','now','+2 hours')
GROUP BY c.id
ORDER BY amount_usd DESC, c.id;

-- Customers who have never sent a transfer
SELECT c.id, c.name FROM customers c
WHERE NOT EXISTS (SELECT 1 FROM transfers t WHERE t.customer_id = c.id)
ORDER BY c.id;
