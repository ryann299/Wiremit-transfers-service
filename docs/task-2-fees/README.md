# Task 2 — Fee calculation

[fees.js](../../fees.js) computes 3% in integer cents, rounds half cents up, and applies the USD 2.00 minimum. The browser previews the result and the API recalculates it before saving.

```js
Math.max(200, Math.floor((amountCents * 3 + 50) / 100))
```

| USD amount | USD fee |
| ---: | ---: |
| 10.00 | 2.00 |
| 50.00 | 2.00 |
| 66.67 | 2.00 |
| 100.00 | 3.00 |
| 1,000.00 | 30.00 |
| 75.50 | 2.27 |

Run `npm test` to verify all examples and the extra rounding case in [test.js](../../test.js).
