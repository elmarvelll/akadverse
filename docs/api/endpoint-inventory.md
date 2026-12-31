# API endpoint inventory

Inventory derived from route files and exported methods; not a claim of complete request/response schema documentation. Existing API paths are preserved.

| URL | Methods | Handler |
|---|---|---|
| `/api/admin/institutions/[id]` | GET, PATCH | `src/app/api/admin/institutions/[id]/route.ts` |
| `/api/admin/institutions` | GET, POST | `src/app/api/admin/institutions/route.ts` |
| `/api/admin/institutions/search` | GET | `src/app/api/admin/institutions/search/route.ts` |
| `/api/auth/[...nextauth]` | GET, POST | `src/app/api/auth/[...nextauth]/route.ts` |
| `/api/cron/ai-ingest` | GET | `src/app/api/cron/ai-ingest/route.ts` |
| `/api/cron/checkout-reconcile` | GET | `src/app/api/cron/checkout-reconcile/route.ts` |
| `/api/cron/deliverer-inventory` | GET | `src/app/api/cron/deliverer-inventory/route.ts` |
| `/api/cron/delivery-retry` | GET | `src/app/api/cron/delivery-retry/route.ts` |
| `/api/cron/delivery-schedule` | GET | `src/app/api/cron/delivery-schedule/route.ts` |
| `/api/cron/email-retry` | GET | `src/app/api/cron/email-retry/route.ts` |
| `/api/cron/learning-ai` | GET | `src/app/api/cron/learning-ai/route.ts` |
| `/api/cron/pickup-deadline-reminder` | GET | `src/app/api/cron/pickup-deadline-reminder/route.ts` |
| `/api/cron/revision-generation` | GET | `src/app/api/cron/revision-generation/route.ts` |
| `/api/cron/seller-payout` | GET | `src/app/api/cron/seller-payout/route.ts` |
| `/api/cron/seller-response` | GET | `src/app/api/cron/seller-response/route.ts` |
| `/api/cron/vendor-dispute-window-sweep` | GET | `src/app/api/cron/vendor-dispute-window-sweep/route.ts` |
| `/api/cron/vendor-slot-briefing` | GET | `src/app/api/cron/vendor-slot-briefing/route.ts` |
| `/api/e-learning/admin/learning` | GET, POST | `src/app/api/e-learning/admin/learning/route.ts` |
| `/api/e-learning/admin/revision-generation` | GET, POST | `src/app/api/e-learning/admin/revision-generation/route.ts` |
| `/api/e-learning/classroom/[sessionId]/state` | GET | `src/app/api/e-learning/classroom/[sessionId]/state/route.ts` |
| `/api/e-learning/classroom/[sessionId]/stuwart` | GET, POST | `src/app/api/e-learning/classroom/[sessionId]/stuwart/route.ts` |
| `/api/e-learning/classroom/[sessionId]/token` | GET | `src/app/api/e-learning/classroom/[sessionId]/token/route.ts` |
| `/api/e-learning/documents/[id]/access` | GET | `src/app/api/e-learning/documents/[id]/access/route.ts` |
| `/api/e-learning/learning` | GET, POST | `src/app/api/e-learning/learning/route.ts` |
| `/api/e-learning/pdfjs/[...asset]` | GET | `src/app/api/e-learning/pdfjs/[...asset]/route.ts` |
| `/api/e-learning/revision` | GET, POST | `src/app/api/e-learning/revision/route.ts` |
| `/api/e-learning/stewart/attachments` | DELETE, POST | `src/app/api/e-learning/stewart/attachments/route.ts` |
| `/api/e-learning/stewart/chat` | POST | `src/app/api/e-learning/stewart/chat/route.ts` |
| `/api/e-learning/stewart/conversations/[id]/messages` | POST | `src/app/api/e-learning/stewart/conversations/[id]/messages/route.ts` |
| `/api/e-learning/stewart/conversations/[id]` | DELETE, GET | `src/app/api/e-learning/stewart/conversations/[id]/route.ts` |
| `/api/e-learning/stewart/conversations` | GET, POST | `src/app/api/e-learning/stewart/conversations/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/approve` | POST | `src/app/api/marketplace/admin/businesses/[businessId]/approve/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/block` | POST | `src/app/api/marketplace/admin/businesses/[businessId]/block/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/financials` | GET | `src/app/api/marketplace/admin/businesses/[businessId]/financials/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/pricing` | GET, PUT | `src/app/api/marketplace/admin/businesses/[businessId]/pricing/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/reject` | POST | `src/app/api/marketplace/admin/businesses/[businessId]/reject/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/reject-verification` | POST | `src/app/api/marketplace/admin/businesses/[businessId]/reject-verification/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]` | GET | `src/app/api/marketplace/admin/businesses/[businessId]/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/unblock` | POST | `src/app/api/marketplace/admin/businesses/[businessId]/unblock/route.ts` |
| `/api/marketplace/admin/businesses/[businessId]/verify` | POST | `src/app/api/marketplace/admin/businesses/[businessId]/verify/route.ts` |
| `/api/marketplace/admin/businesses` | GET | `src/app/api/marketplace/admin/businesses/route.ts` |
| `/api/marketplace/admin/deliverers/[delivererId]/approve` | POST | `src/app/api/marketplace/admin/deliverers/[delivererId]/approve/route.ts` |
| `/api/marketplace/admin/deliverers/[delivererId]/reject` | POST | `src/app/api/marketplace/admin/deliverers/[delivererId]/reject/route.ts` |
| `/api/marketplace/admin/deliverers/[delivererId]/suspend` | POST | `src/app/api/marketplace/admin/deliverers/[delivererId]/suspend/route.ts` |
| `/api/marketplace/admin/deliverers/assignments` | GET | `src/app/api/marketplace/admin/deliverers/assignments/route.ts` |
| `/api/marketplace/admin/deliverers` | GET | `src/app/api/marketplace/admin/deliverers/route.ts` |
| `/api/marketplace/admin/deliveries/assign-planned` | POST | `src/app/api/marketplace/admin/deliveries/assign-planned/route.ts` |
| `/api/marketplace/admin/deliveries/overview` | GET | `src/app/api/marketplace/admin/deliveries/overview/route.ts` |
| `/api/marketplace/admin/deliveries/ready-items` | GET | `src/app/api/marketplace/admin/deliveries/ready-items/route.ts` |
| `/api/marketplace/admin/deliveries` | POST | `src/app/api/marketplace/admin/deliveries/route.ts` |
| `/api/marketplace/admin/delivery-operations/bookings/[bookingId]/confirm-code` | POST | `src/app/api/marketplace/admin/delivery-operations/bookings/[bookingId]/confirm-code/route.ts` |
| `/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reassign` | POST | `src/app/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reassign/route.ts` |
| `/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reissue-code` | POST | `src/app/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reissue-code/route.ts` |
| `/api/marketplace/admin/delivery-operations/check-in` | POST | `src/app/api/marketplace/admin/delivery-operations/check-in/route.ts` |
| `/api/marketplace/admin/delivery-operations/late-submissions/[submissionId]/review` | POST | `src/app/api/marketplace/admin/delivery-operations/late-submissions/[submissionId]/review/route.ts` |
| `/api/marketplace/admin/delivery-operations/meeting-point` | GET, PUT | `src/app/api/marketplace/admin/delivery-operations/meeting-point/route.ts` |
| `/api/marketplace/admin/delivery-operations/overdue` | GET | `src/app/api/marketplace/admin/delivery-operations/overdue/route.ts` |
| `/api/marketplace/admin/delivery-operations` | GET | `src/app/api/marketplace/admin/delivery-operations/route.ts` |
| `/api/marketplace/admin/delivery-roster/changes/preview` | POST | `src/app/api/marketplace/admin/delivery-roster/changes/preview/route.ts` |
| `/api/marketplace/admin/delivery-roster/changes` | POST | `src/app/api/marketplace/admin/delivery-roster/changes/route.ts` |
| `/api/marketplace/admin/delivery-roster/date` | GET | `src/app/api/marketplace/admin/delivery-roster/date/route.ts` |
| `/api/marketplace/admin/delivery-roster/plans` | PUT | `src/app/api/marketplace/admin/delivery-roster/plans/route.ts` |
| `/api/marketplace/admin/delivery-roster` | GET | `src/app/api/marketplace/admin/delivery-roster/route.ts` |
| `/api/marketplace/admin/delivery-roster/slots/[slotId]` | PATCH | `src/app/api/marketplace/admin/delivery-roster/slots/[slotId]/route.ts` |
| `/api/marketplace/admin/delivery-roster/slots` | GET, POST | `src/app/api/marketplace/admin/delivery-roster/slots/route.ts` |
| `/api/marketplace/admin/disputes/[orderId]/resolve` | POST | `src/app/api/marketplace/admin/disputes/[orderId]/resolve/route.ts` |
| `/api/marketplace/admin/disputes` | GET | `src/app/api/marketplace/admin/disputes/route.ts` |
| `/api/marketplace/admin/dropoffs/[orderId]/confirm` | POST | `src/app/api/marketplace/admin/dropoffs/[orderId]/confirm/route.ts` |
| `/api/marketplace/admin/dropoffs` | GET | `src/app/api/marketplace/admin/dropoffs/route.ts` |
| `/api/marketplace/admin/events` | GET | `src/app/api/marketplace/admin/events/route.ts` |
| `/api/marketplace/admin/fines` | GET | `src/app/api/marketplace/admin/fines/route.ts` |
| `/api/marketplace/admin/notifications` | GET | `src/app/api/marketplace/admin/notifications/route.ts` |
| `/api/marketplace/admin/notifications/[id]/read` | POST | `src/app/api/marketplace/admin/notifications/[id]/read/route.ts` |
| `/api/marketplace/admin/notifications/stream` | GET | `src/app/api/marketplace/admin/notifications/stream/route.ts` |
| `/api/marketplace/admin/overview` | GET | `src/app/api/marketplace/admin/overview/route.ts` |
| `/api/marketplace/admin/products/[productId]` | GET | `src/app/api/marketplace/admin/products/[productId]/route.ts` |
| `/api/marketplace/admin/products` | GET | `src/app/api/marketplace/admin/products/route.ts` |
| `/api/marketplace/admin/reports/[reportId]/review` | POST | `src/app/api/marketplace/admin/reports/[reportId]/review/route.ts` |
| `/api/marketplace/admin/reports` | GET | `src/app/api/marketplace/admin/reports/route.ts` |
| `/api/marketplace/admin/settings` | GET, PUT | `src/app/api/marketplace/admin/settings/route.ts` |
| `/api/marketplace/admin/users/[userId]/block` | POST | `src/app/api/marketplace/admin/users/[userId]/block/route.ts` |
| `/api/marketplace/admin/users/[userId]/disable` | POST | `src/app/api/marketplace/admin/users/[userId]/disable/route.ts` |
| `/api/marketplace/admin/users/[userId]` | GET | `src/app/api/marketplace/admin/users/[userId]/route.ts` |
| `/api/marketplace/admin/users/[userId]/unblock` | POST | `src/app/api/marketplace/admin/users/[userId]/unblock/route.ts` |
| `/api/marketplace/admin/users` | GET | `src/app/api/marketplace/admin/users/route.ts` |
| `/api/marketplace/admin/vendor-delivery/bookings` | GET | `src/app/api/marketplace/admin/vendor-delivery/bookings/route.ts` |
| `/api/marketplace/admin/vendor-delivery/orders/[orderId]/items/[itemId]/refund` | POST | `src/app/api/marketplace/admin/vendor-delivery/orders/[orderId]/items/[itemId]/refund/route.ts` |
| `/api/marketplace/admin/vendor-delivery/roster/[assignmentId]` | DELETE | `src/app/api/marketplace/admin/vendor-delivery/roster/[assignmentId]/route.ts` |
| `/api/marketplace/admin/vendor-delivery/roster` | GET, POST | `src/app/api/marketplace/admin/vendor-delivery/roster/route.ts` |
| `/api/marketplace/admin/vendor-delivery/roster/upcoming` | GET | `src/app/api/marketplace/admin/vendor-delivery/roster/upcoming/route.ts` |
| `/api/marketplace/admin/vendor-delivery/slots/[slotId]` | PATCH | `src/app/api/marketplace/admin/vendor-delivery/slots/[slotId]/route.ts` |
| `/api/marketplace/admin/vendor-delivery/slots` | GET, POST | `src/app/api/marketplace/admin/vendor-delivery/slots/route.ts` |
| `/api/marketplace/businesses/[id]/fines/[fineId]/initialize` | POST | `src/app/api/marketplace/businesses/[id]/fines/[fineId]/initialize/route.ts` |
| `/api/marketplace/businesses/[id]/fines/[fineId]/verify` | POST | `src/app/api/marketplace/businesses/[id]/fines/[fineId]/verify/route.ts` |
| `/api/marketplace/businesses/[id]/fines` | GET | `src/app/api/marketplace/businesses/[id]/fines/route.ts` |
| `/api/marketplace/businesses/[id]/orders/[orderId]/accept` | POST | `src/app/api/marketplace/businesses/[id]/orders/[orderId]/accept/route.ts` |
| `/api/marketplace/businesses/[id]/orders/[orderId]/drop-off` | POST | `src/app/api/marketplace/businesses/[id]/orders/[orderId]/drop-off/route.ts` |
| `/api/marketplace/businesses/[id]/orders/[orderId]/items/[itemId]/reject` | POST | `src/app/api/marketplace/businesses/[id]/orders/[orderId]/items/[itemId]/reject/route.ts` |
| `/api/marketplace/businesses/[id]/orders/[orderId]/ready` | POST | `src/app/api/marketplace/businesses/[id]/orders/[orderId]/ready/route.ts` |
| `/api/marketplace/businesses/[id]/orders/[orderId]/reject` | POST | `src/app/api/marketplace/businesses/[id]/orders/[orderId]/reject/route.ts` |
| `/api/marketplace/businesses/[id]/orders` | GET | `src/app/api/marketplace/businesses/[id]/orders/route.ts` |
| `/api/marketplace/businesses/[id]/products/[productId]` | DELETE, GET, PATCH | `src/app/api/marketplace/businesses/[id]/products/[productId]/route.ts` |
| `/api/marketplace/businesses/[id]/products` | GET, POST | `src/app/api/marketplace/businesses/[id]/products/route.ts` |
| `/api/marketplace/businesses/[id]/report` | POST | `src/app/api/marketplace/businesses/[id]/report/route.ts` |
| `/api/marketplace/businesses/[id]` | GET, PATCH | `src/app/api/marketplace/businesses/[id]/route.ts` |
| `/api/marketplace/businesses/[id]/verification-request` | POST | `src/app/api/marketplace/businesses/[id]/verification-request/route.ts` |
| `/api/marketplace/businesses/featured` | GET | `src/app/api/marketplace/businesses/featured/route.ts` |
| `/api/marketplace/businesses` | GET, POST | `src/app/api/marketplace/businesses/route.ts` |
| `/api/marketplace/cart/[itemId]` | DELETE, PATCH | `src/app/api/marketplace/cart/[itemId]/route.ts` |
| `/api/marketplace/cart` | GET, POST | `src/app/api/marketplace/cart/route.ts` |
| `/api/marketplace/checkout/cancel` | POST | `src/app/api/marketplace/checkout/cancel/route.ts` |
| `/api/marketplace/checkout/initialize` | POST | `src/app/api/marketplace/checkout/initialize/route.ts` |
| `/api/marketplace/checkout/summary` | GET | `src/app/api/marketplace/checkout/summary/route.ts` |
| `/api/marketplace/checkout/verify` | POST | `src/app/api/marketplace/checkout/verify/route.ts` |
| `/api/marketplace/deliverer/apply` | POST | `src/app/api/marketplace/deliverer/apply/route.ts` |
| `/api/marketplace/deliverer/bookings/[bookingId]/confirm` | POST | `src/app/api/marketplace/deliverer/bookings/[bookingId]/confirm/route.ts` |
| `/api/marketplace/deliverer/bookings/[bookingId]/fail-attempt` | POST | `src/app/api/marketplace/deliverer/bookings/[bookingId]/fail-attempt/route.ts` |
| `/api/marketplace/deliverer/deliveries/[deliveryItemId]/deliver` | POST | `src/app/api/marketplace/deliverer/deliveries/[deliveryItemId]/deliver/route.ts` |
| `/api/marketplace/deliverer/deliveries/[deliveryItemId]/fail-attempt` | POST | `src/app/api/marketplace/deliverer/deliveries/[deliveryItemId]/fail-attempt/route.ts` |
| `/api/marketplace/deliverer/deliveries/[deliveryItemId]/out-for-delivery` | POST | `src/app/api/marketplace/deliverer/deliveries/[deliveryItemId]/out-for-delivery/route.ts` |
| `/api/marketplace/deliverer/deliveries` | GET | `src/app/api/marketplace/deliverer/deliveries/route.ts` |
| `/api/marketplace/deliverer/handoffs/[handoffId]/confirm-pickup` | POST | `src/app/api/marketplace/deliverer/handoffs/[handoffId]/confirm-pickup/route.ts` |
| `/api/marketplace/deliverer/handoffs` | GET | `src/app/api/marketplace/deliverer/handoffs/route.ts` |
| `/api/marketplace/deliverer/manifest` | GET | `src/app/api/marketplace/deliverer/manifest/route.ts` |
| `/api/marketplace/deliverer/payout-account` | GET, PUT | `src/app/api/marketplace/deliverer/payout-account/route.ts` |
| `/api/marketplace/deliverer/roster` | GET | `src/app/api/marketplace/deliverer/roster/route.ts` |
| `/api/marketplace/deliverer/schedule` | GET | `src/app/api/marketplace/deliverer/schedule/route.ts` |
| `/api/marketplace/deliverer/status` | GET | `src/app/api/marketplace/deliverer/status/route.ts` |
| `/api/marketplace/deliverer/student-email/request-otp` | POST | `src/app/api/marketplace/deliverer/student-email/request-otp/route.ts` |
| `/api/marketplace/deliverer/student-email/verify-otp` | POST | `src/app/api/marketplace/deliverer/student-email/verify-otp/route.ts` |
| `/api/marketplace/notifications/[id]/read` | POST | `src/app/api/marketplace/notifications/[id]/read/route.ts` |
| `/api/marketplace/notifications` | GET | `src/app/api/marketplace/notifications/route.ts` |
| `/api/marketplace/notifications/stream` | GET | `src/app/api/marketplace/notifications/stream/route.ts` |
| `/api/marketplace/orders/[id]/dispute` | POST | `src/app/api/marketplace/orders/[id]/dispute/route.ts` |
| `/api/marketplace/orders` | GET | `src/app/api/marketplace/orders/route.ts` |
| `/api/marketplace/paystack/banks` | GET | `src/app/api/marketplace/paystack/banks/route.ts` |
| `/api/marketplace/paystack/resolve-account` | GET | `src/app/api/marketplace/paystack/resolve-account/route.ts` |
| `/api/marketplace/products/[id]` | GET | `src/app/api/marketplace/products/[id]/route.ts` |
| `/api/marketplace/search/products` | GET | `src/app/api/marketplace/search/products/route.ts` |
| `/api/marketplace/settings` | GET | `src/app/api/marketplace/settings/route.ts` |
| `/api/marketplace/uploads` | POST | `src/app/api/marketplace/uploads/route.ts` |
| `/api/marketplace/vendor/[id]/capacity` | DELETE, GET, PUT | `src/app/api/marketplace/vendor/[id]/capacity/route.ts` |
| `/api/marketplace/vendor/[id]/orders/[orderId]/fail` | POST | `src/app/api/marketplace/vendor/[id]/orders/[orderId]/fail/route.ts` |
| `/api/marketplace/vendor/[id]/orders/[orderId]/ready` | POST | `src/app/api/marketplace/vendor/[id]/orders/[orderId]/ready/route.ts` |
| `/api/marketplace/vendor/[id]/orders` | GET | `src/app/api/marketplace/vendor/[id]/orders/route.ts` |
| `/api/marketplace/vendor/[id]/pause` | DELETE, POST | `src/app/api/marketplace/vendor/[id]/pause/route.ts` |
| `/api/marketplace/vendor/[id]/products/[productId]` | DELETE, GET, PATCH | `src/app/api/marketplace/vendor/[id]/products/[productId]/route.ts` |
| `/api/marketplace/vendor/[id]/products` | GET, POST | `src/app/api/marketplace/vendor/[id]/products/route.ts` |
| `/api/marketplace/vendor/[id]/profile` | GET, PATCH | `src/app/api/marketplace/vendor/[id]/profile/route.ts` |
| `/api/marketplace/vendor/[id]` | GET | `src/app/api/marketplace/vendor/[id]/route.ts` |
| `/api/marketplace/vendor/[id]/schedule/dates` | DELETE, PUT | `src/app/api/marketplace/vendor/[id]/schedule/dates/route.ts` |
| `/api/marketplace/vendor/[id]/schedule` | GET, PUT | `src/app/api/marketplace/vendor/[id]/schedule/route.ts` |
| `/api/marketplace/vendor/[id]/sides/[sideId]` | DELETE, PATCH | `src/app/api/marketplace/vendor/[id]/sides/[sideId]/route.ts` |
| `/api/marketplace/vendor/[id]/sides` | GET, POST | `src/app/api/marketplace/vendor/[id]/sides/route.ts` |
| `/api/marketplace/vendor/apply` | POST | `src/app/api/marketplace/vendor/apply/route.ts` |
| `/api/marketplace/vendor/featured` | GET | `src/app/api/marketplace/vendor/featured/route.ts` |
| `/api/marketplace/vendor/popular-items` | GET | `src/app/api/marketplace/vendor/popular-items/route.ts` |
| `/api/marketplace/vendor-cart/[itemId]` | DELETE, PATCH | `src/app/api/marketplace/vendor-cart/[itemId]/route.ts` |
| `/api/marketplace/vendor-cart` | GET, POST | `src/app/api/marketplace/vendor-cart/route.ts` |
| `/api/marketplace/vendor-checkout/initialize` | POST | `src/app/api/marketplace/vendor-checkout/initialize/route.ts` |
| `/api/marketplace/vendor-checkout/summary` | GET | `src/app/api/marketplace/vendor-checkout/summary/route.ts` |
| `/api/marketplace/vendor-delivery/slots` | GET | `src/app/api/marketplace/vendor-delivery/slots/route.ts` |
| `/api/password-reset/complete` | POST | `src/app/api/password-reset/complete/route.ts` |
| `/api/password-reset/resend` | POST | `src/app/api/password-reset/resend/route.ts` |
| `/api/password-reset/start` | POST | `src/app/api/password-reset/start/route.ts` |
| `/api/productivity/assistant` | GET, POST | `src/app/api/productivity/assistant/route.ts` |
| `/api/productivity/assistant/service` | POST | `src/app/api/productivity/assistant/service/route.ts` |
| `/api/productivity/buddy` | GET, PATCH, POST | `src/app/api/productivity/buddy/route.ts` |
| `/api/productivity` | POST | `src/app/api/productivity/route.ts` |
| `/api/register` | POST | `src/app/api/register/route.ts` |
| `/api/signup/institutions` | GET | `src/app/api/signup/institutions/route.ts` |
| `/api/signup/staff/complete` | POST | `src/app/api/signup/staff/complete/route.ts` |
| `/api/signup/staff/resend` | POST | `src/app/api/signup/staff/resend/route.ts` |
| `/api/signup/staff/start` | POST | `src/app/api/signup/staff/start/route.ts` |
| `/api/signup/staff/verify` | POST | `src/app/api/signup/staff/verify/route.ts` |
| `/api/signup/student/complete` | POST | `src/app/api/signup/student/complete/route.ts` |
| `/api/signup/student/google-context` | GET | `src/app/api/signup/student/google-context/route.ts` |
| `/api/signup/student/options` | GET | `src/app/api/signup/student/options/route.ts` |
| `/api/signup/student/resend` | POST | `src/app/api/signup/student/resend/route.ts` |
| `/api/signup/student/start` | POST | `src/app/api/signup/student/start/route.ts` |
| `/api/signup/student/verify` | POST | `src/app/api/signup/student/verify/route.ts` |
| `/api/speech/token` | POST | `src/app/api/speech/token/route.ts` |
| `/api/speech/usage` | POST | `src/app/api/speech/usage/route.ts` |
| `/api/storage/local/[...key]` | GET, PUT | `src/app/api/storage/local/[...key]/route.ts` |
| `/api/webhooks/ai-ingest` | POST | `src/app/api/webhooks/ai-ingest/route.ts` |
| `/api/webhooks/paystack` | POST | `src/app/api/webhooks/paystack/route.ts` |
| `/api/webhooks/tutor/questions` | POST | `src/app/api/webhooks/tutor/questions/route.ts` |
