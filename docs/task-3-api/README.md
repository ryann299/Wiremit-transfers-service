# Task 3 — Transfer API

Run npm start from the repository root. Use http://localhost:3000, or http://127.0.0.1:3307 when starting with full Visual Studio.

| Route | Behavior |
| --- | --- |
| GET /health | Returns 200 with status ok, or 503 if the database query fails. |
| POST /transfers | Validates the amount and saved recipient, then stores a pending transfer. Returns 201 or 400. |
| GET /transfers/{id} | Returns a transfer or 404. |
| PATCH /transfers/{id}/cancel | Cancels a pending transfer. Returns 404 for a missing row or 409 for an incompatible status. |
| GET /customers/{id}/transfers | Lists newest first and supports a status filter. |

Try the routes with PowerShell. Sample customer 1 owns recipient 2.

~~~powershell
$base = 'http://localhost:3000'
Invoke-RestMethod "$base/health"
$body = @{ customerId = 1; recipientId = 2; amount = '80.00' } | ConvertTo-Json
$transfer = Invoke-RestMethod "$base/transfers" -Method Post -ContentType 'application/json' -Body $body
Invoke-RestMethod "$base/transfers/$($transfer.id)"
Invoke-RestMethod "$base/customers/1/transfers?status=PENDING"
Invoke-RestMethod "$base/transfers/$($transfer.id)/cancel" -Method Patch
~~~

Try 9.99 to see validation reject the request. Run npm test for automated coverage. [Server routes](../../server.js) · [Tests](../../test.js)
