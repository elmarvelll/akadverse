# Payment lifecycle

How a Marketplace checkout becomes a paid order, and the rules that keep stock, vendor capacity and order lists correct. Moved here from the October 2026 implementation report, which was deleted when `docs/` was restructured. Code comments in `src/services/marketplace/` and `prisma/schema.prisma` point here.

## From checkout to paid order

```text
initialize ── reserve stock (+ vendor capacity) ── CheckoutPayment PENDING (amount, cart lines, expiresAt = +30 min)
   │            orders exist with paymentStatus "pending": hidden everywhere, cannot be accepted
   ▼
Paystack popup
   ├─ success callback ─▶ POST verify ─┐
   ├─ closed ───────────▶ POST cancel ─┤
   └─ (tab closed) ······ webhook ─────┼─▶ reconcileCheckoutPayment(reference, trigger)
                          sweep/retry ─┘        │  always: server-side Paystack verify
                                                ▼
   success + reference/amount/currency match ─▶ PAID   orders "paid" (vendor: ACCEPTED), booking CONFIRMED,
                                                       owner email queued, cart lines of THIS checkout cleared
   success but mismatch ──────────────────────▶ NEEDS_REVIEW (admins notified; nothing finalized)
   failed / reversed ─────────────────────────▶ FAILED     stock + capacity released
   abandoned / not found, on cancel or retry ─▶ ABANDONED  released
   abandoned / not found, sweep after expiry ─▶ EXPIRED    released
   abandoned / not found, on verify ──────────▶ unchanged (202 / 404)
   still pending at Paystack ─────────────────▶ unchanged (released by the sweep after 24h)
   no answer (timeout, 5xx, bad body) ────────▶ unchanged, error recorded, caller told to retry
```

- **Exactly once.** `PENDING→PAID` and `PENDING→released` are conditional updates inside the same transaction as their side effects. Of any number of concurrent callers one wins; the others read the final state.
- **Inventory.** Stock is deducted once, at initialize. Success leaves it deducted. A release adds it back once. Stock that was never reserved is never "restored".
- **Late success.** If Paystack reports success for a checkout that was already released (the browser said cancelled, or a bank transfer settled late), stock is re-reserved and vendor capacity re-checked in a transaction. If that fails the checkout becomes `NEEDS_REVIEW`: the buyer paid, so it is flagged, never dropped.
- **Cart.** Untouched until payment succeeds; then only the lines that checkout covered are removed.

## Order visibility

Only paid orders exist as far as users are concerned. Every buyer, seller, vendor and admin list, count, stat and seller action filters on `PAID_ORDER` (`src/services/marketplace/order/shared/paid-order.ts`).

| Situation | Behaviour |
|---|---|
| Unpaid order | Not listed anywhere. `accept`, `reject`, `ready`, `drop-off` and `dispute` return 404 for it |
| Released attempt | `Order.status = CANCELLED`, `paymentStatus = abandoned`, `failed` or `expired`, booking `CANCELLED` (internal record only) |
| Vendor and business order lists | Newest first, by `createdAt`, with `id` as the tie-break. This replaced an earlier oldest-first rule |

## Vendor delivery capacity

- One unit of capacity per vendor order, per timeframe, per date.
- Paid orders count, and so do unpaid orders less than 30 minutes old whose booking isn't cancelled.
- Dates are calendar dates in `Africa/Lagos`, stored as UTC midnight; the weekday is read with `getUTCDay()`.
- Closing a date or lowering capacity below what is booked keeps existing orders, which are still fulfilled. Only new bookings stop, and the dashboard flags the date as over capacity. Changing weekdays never moves an existing order.
- Business (non-vendor) sellers have no per-date capacity: their customers don't pick a date (an estimate comes from `BusinessDeliveryDay`).

## Paystack mode

`PAYSTACK_MODE` (`test`, the default, or `live`) selects the secret key and the publishable key together, so the server and the checkout popup always use the same mode. Before this, production verified with the live secret while the browser used the test publishable key, and every verify failed with "Transaction reference not found". The webhook signature uses the same secret. Going live means setting `PAYSTACK_MODE=live` with both live keys; no code change.

Confirm in the Paystack dashboard that the webhook URL is `https://<domain>/api/webhooks/paystack` for the mode in use.

## Reconciliation schedule

`GET /api/cron/checkout-reconcile` and `GET /api/cron/email-retry` (with `Authorization: Bearer $CRON_SECRET`) expire stale reservations and retry emails. They are **not** in `vercel.json`, which only holds daily jobs because of the current Vercel plan's limit. Both sweeps also run after every checkout initialize, but an idle site won't expire reservations until the next checkout. Schedule them every 10–15 minutes from an external scheduler if that matters.
