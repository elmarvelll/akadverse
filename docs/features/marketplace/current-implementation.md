# marketplace: current implementation

Status: existing implementation reorganized; no new product functionality.

Roles: student customer, vendor/business owner, deliverer; administration by the `super_admin` role.

Workflow: Customers browse and checkout, sellers manage products/orders and physical handoffs, deliverers follow rosters and OTP confirmations, administrators manage approval/pricing/delivery. Vendor and business financial and delivery flows remain distinct.

## Ownership and security

Frontend implementation: src/features/marketplace. Backend: src/services/marketplace. Route adapters retain server behavior; client code uses existing APIs/Server Actions. Authentication and role/resource/tenant checks remain with existing services. Academic data uses the separate academic client; Marketplace/Productivity use the composed Core client. External provider configuration is unchanged. Missing provider infrastructure and database fixtures must be reported as blocked rather than hidden.

Tests are in `__tests__` folders next to the code they cover, under `src/services/marketplace/`, `src/features/marketplace/` and `src/app/api/marketplace/`. Run them with `npm run test:marketplace`.

Observed Prisma delegates in service queries (static, not exhaustive model relationships): accountState, adminActionLog, business, businessDeliveryDay, businessDeliveryPrice, businessPricingSettings, businessReport, businessVerificationRequest, cartItem, centralDeliverySlot, checkoutFinancialSnapshot, checkoutPayment, deliverer, delivererRosterAssignment, delivery, deliveryCodeSubmission, deliveryConfirmationOverdue, deliveryHandoverCode, deliveryItem, deliveryRosterSettings, deliveryShiftCheckIn, delivery_x_businesses, emailDelivery, lateDeliveryFine, marketplaceSettings, notification, order, orderEvent, orderItem, product, productImage, productVariant, rosterAssignment, rosterException, rosterSlotDay, scheduledDelivery, side, slotBriefingNotice, user, variantField, variantValue, variantValueOnProductVariant, vendorDeliveryBooking, vendorDeliveryDateOverride, vendorDeliverySlot, vendorTimeframeCapacity, vendorTimeframeCapacityOverride. See the original schemas for full relationships. No query filter, financial rule, prompt, retry policy or transaction scope was intentionally changed.

## Canonical interfaces

| URL | View |
|---|---|
| `/admin/marketplace/businesses/[businessId]` | `src/features/marketplace/admin/businesses/[businessId]/views/PageView.tsx` |
| `/admin/marketplace/businesses/[businessId]/pricing` | `src/features/marketplace/admin/businesses/[businessId]/pricing/views/PageView.tsx` |
| `/admin/marketplace/businesses` | `src/features/marketplace/admin/businesses/views/PageView.tsx` |
| `/admin/marketplace/deliverers/assignments` | `src/features/marketplace/admin/deliverers/assignments/views/PageView.tsx` |
| `/admin/marketplace/deliverers` | `src/features/marketplace/admin/deliverers/views/PageView.tsx` |
| `/admin/marketplace/deliveries/assign` | `src/features/marketplace/admin/deliveries/assign/views/PageView.tsx` |
| `/admin/marketplace/deliveries/businesses/assign` | `src/features/marketplace/admin/deliveries/businesses/assign/views/PageView.tsx` |
| `/admin/marketplace/deliveries/businesses` | `src/features/marketplace/admin/deliveries/businesses/views/PageView.tsx` |
| `/admin/marketplace/deliveries` | `src/features/marketplace/admin/deliveries/views/PageView.tsx` |
| `/admin/marketplace/deliveries/vendors` | `src/features/marketplace/admin/deliveries/vendors/views/PageView.tsx` |
| `/admin/marketplace/delivery-operations` | `src/features/marketplace/admin/delivery-operations/views/PageView.tsx` |
| `/admin/marketplace/delivery-roster` | `src/features/marketplace/admin/delivery-roster/views/PageView.tsx` |
| `/admin/marketplace/disputes` | `src/features/marketplace/admin/disputes/views/PageView.tsx` |
| `/admin/marketplace/dropoffs` | `src/features/marketplace/admin/dropoffs/views/PageView.tsx` |
| `/admin/marketplace/events` | `src/features/marketplace/admin/events/views/PageView.tsx` |
| `/admin/marketplace/fines` | `src/features/marketplace/admin/fines/views/PageView.tsx` |
| `/admin/marketplace` | `src/features/marketplace/admin/views/PageView.tsx` |
| `/admin/marketplace/products/[productId]` | `src/features/marketplace/admin/products/[productId]/views/PageView.tsx` |
| `/admin/marketplace/products` | `src/features/marketplace/admin/products/views/PageView.tsx` |
| `/admin/marketplace/reports` | `src/features/marketplace/admin/reports/views/PageView.tsx` |
| `/admin/marketplace/settings` | `src/features/marketplace/admin/settings/views/PageView.tsx` |
| `/admin/marketplace/users/[userId]` | `src/features/marketplace/admin/users/[userId]/views/PageView.tsx` |
| `/admin/marketplace/users` | `src/features/marketplace/admin/users/views/PageView.tsx` |
| `/admin/marketplace/vendor-delivery` | `src/features/marketplace/admin/vendor-delivery/views/PageView.tsx` |
| `/admin/marketplace/verifications` | `src/features/marketplace/admin/verifications/views/PageView.tsx` |
| `/marketplace/business/[id]/analytics` | `src/features/marketplace/business/[id]/analytics/views/PageView.tsx` |
| `/marketplace/business/[id]/orders` | `src/features/marketplace/business/[id]/orders/views/PageView.tsx` |
| `/marketplace/business/[id]` | `src/features/marketplace/business/[id]/views/PageView.tsx` |
| `/marketplace/business/[id]/products/[productId]/edit` | `src/features/marketplace/business/[id]/products/[productId]/edit/views/PageView.tsx` |
| `/marketplace/business/[id]/products/create` | `src/features/marketplace/business/[id]/products/create/views/PageView.tsx` |
| `/marketplace/business/[id]/products` | `src/features/marketplace/business/[id]/products/views/PageView.tsx` |
| `/marketplace/business/create` | `src/features/marketplace/business/create/views/PageView.tsx` |
| `/student/marketplace/checkout` | `src/features/marketplace/customer/checkout/views/PageView.tsx` |
| `/marketplace/deliverer/apply` | `src/features/marketplace/deliverer/apply/views/PageView.tsx` |
| `/marketplace/deliverer` | `src/features/marketplace/deliverer/views/PageView.tsx` |
| `/student/marketplace/explore` | `src/features/marketplace/customer/explore/views/PageView.tsx` |
| `/student/marketplace/orders` | `src/features/marketplace/customer/orders/views/PageView.tsx` |
| `/student/marketplace` | `src/features/marketplace/customer/views/PageView.tsx` |
| `/student/marketplace/vendor-checkout` | `src/features/marketplace/customer/vendor-checkout/views/PageView.tsx` |
| `/marketplace/vendor-dashboard/[id]/orders` | `src/features/marketplace/vendor/dashboard/[id]/orders/views/PageView.tsx` |
| `/marketplace/vendor-dashboard/[id]` | `src/features/marketplace/vendor/dashboard/[id]/views/PageView.tsx` |
| `/marketplace/vendor-dashboard/[id]/products/[productId]/edit` | `src/features/marketplace/vendor/dashboard/[id]/products/[productId]/edit/views/PageView.tsx` |
| `/marketplace/vendor-dashboard/[id]/products/create` | `src/features/marketplace/vendor/dashboard/[id]/products/create/views/PageView.tsx` |
| `/marketplace/vendor-dashboard/[id]/products` | `src/features/marketplace/vendor/dashboard/[id]/products/views/PageView.tsx` |
| `/marketplace/vendor-dashboard/[id]/sides` | `src/features/marketplace/vendor/dashboard/[id]/sides/views/PageView.tsx` |
| `/marketplace/vendor/[id]` | `src/features/marketplace/vendor/[id]/views/PageView.tsx` |
| `/marketplace/vendor/apply` | `src/features/marketplace/vendor/apply/views/PageView.tsx` |

## API handlers

- POST `/api/marketplace/admin/businesses/[businessId]/approve` — `src/app/api/marketplace/admin/businesses/[businessId]/approve/route.ts`
- POST `/api/marketplace/admin/businesses/[businessId]/block` — `src/app/api/marketplace/admin/businesses/[businessId]/block/route.ts`
- GET `/api/marketplace/admin/businesses/[businessId]/financials` — `src/app/api/marketplace/admin/businesses/[businessId]/financials/route.ts`
- GET, PUT `/api/marketplace/admin/businesses/[businessId]/pricing` — `src/app/api/marketplace/admin/businesses/[businessId]/pricing/route.ts`
- POST `/api/marketplace/admin/businesses/[businessId]/reject` — `src/app/api/marketplace/admin/businesses/[businessId]/reject/route.ts`
- POST `/api/marketplace/admin/businesses/[businessId]/reject-verification` — `src/app/api/marketplace/admin/businesses/[businessId]/reject-verification/route.ts`
- GET `/api/marketplace/admin/businesses/[businessId]` — `src/app/api/marketplace/admin/businesses/[businessId]/route.ts`
- POST `/api/marketplace/admin/businesses/[businessId]/unblock` — `src/app/api/marketplace/admin/businesses/[businessId]/unblock/route.ts`
- POST `/api/marketplace/admin/businesses/[businessId]/verify` — `src/app/api/marketplace/admin/businesses/[businessId]/verify/route.ts`
- GET `/api/marketplace/admin/businesses` — `src/app/api/marketplace/admin/businesses/route.ts`
- POST `/api/marketplace/admin/deliverers/[delivererId]/approve` — `src/app/api/marketplace/admin/deliverers/[delivererId]/approve/route.ts`
- POST `/api/marketplace/admin/deliverers/[delivererId]/reject` — `src/app/api/marketplace/admin/deliverers/[delivererId]/reject/route.ts`
- POST `/api/marketplace/admin/deliverers/[delivererId]/suspend` — `src/app/api/marketplace/admin/deliverers/[delivererId]/suspend/route.ts`
- GET `/api/marketplace/admin/deliverers/assignments` — `src/app/api/marketplace/admin/deliverers/assignments/route.ts`
- GET `/api/marketplace/admin/deliverers` — `src/app/api/marketplace/admin/deliverers/route.ts`
- POST `/api/marketplace/admin/deliveries/assign-planned` — `src/app/api/marketplace/admin/deliveries/assign-planned/route.ts`
- GET `/api/marketplace/admin/deliveries/overview` — `src/app/api/marketplace/admin/deliveries/overview/route.ts`
- GET `/api/marketplace/admin/deliveries/ready-items` — `src/app/api/marketplace/admin/deliveries/ready-items/route.ts`
- POST `/api/marketplace/admin/deliveries` — `src/app/api/marketplace/admin/deliveries/route.ts`
- POST `/api/marketplace/admin/delivery-operations/bookings/[bookingId]/confirm-code` — `src/app/api/marketplace/admin/delivery-operations/bookings/[bookingId]/confirm-code/route.ts`
- POST `/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reassign` — `src/app/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reassign/route.ts`
- POST `/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reissue-code` — `src/app/api/marketplace/admin/delivery-operations/bookings/[bookingId]/reissue-code/route.ts`
- POST `/api/marketplace/admin/delivery-operations/check-in` — `src/app/api/marketplace/admin/delivery-operations/check-in/route.ts`
- POST `/api/marketplace/admin/delivery-operations/late-submissions/[submissionId]/review` — `src/app/api/marketplace/admin/delivery-operations/late-submissions/[submissionId]/review/route.ts`
- GET, PUT `/api/marketplace/admin/delivery-operations/meeting-point` — `src/app/api/marketplace/admin/delivery-operations/meeting-point/route.ts`
- GET `/api/marketplace/admin/delivery-operations/overdue` — `src/app/api/marketplace/admin/delivery-operations/overdue/route.ts`
- GET `/api/marketplace/admin/delivery-operations` — `src/app/api/marketplace/admin/delivery-operations/route.ts`
- POST `/api/marketplace/admin/delivery-roster/changes/preview` — `src/app/api/marketplace/admin/delivery-roster/changes/preview/route.ts`
- POST `/api/marketplace/admin/delivery-roster/changes` — `src/app/api/marketplace/admin/delivery-roster/changes/route.ts`
- GET `/api/marketplace/admin/delivery-roster/date` — `src/app/api/marketplace/admin/delivery-roster/date/route.ts`
- PUT `/api/marketplace/admin/delivery-roster/plans` — `src/app/api/marketplace/admin/delivery-roster/plans/route.ts`
- GET `/api/marketplace/admin/delivery-roster` — `src/app/api/marketplace/admin/delivery-roster/route.ts`
- PATCH `/api/marketplace/admin/delivery-roster/slots/[slotId]` — `src/app/api/marketplace/admin/delivery-roster/slots/[slotId]/route.ts`
- GET, POST `/api/marketplace/admin/delivery-roster/slots` — `src/app/api/marketplace/admin/delivery-roster/slots/route.ts`
- POST `/api/marketplace/admin/disputes/[orderId]/resolve` — `src/app/api/marketplace/admin/disputes/[orderId]/resolve/route.ts`
- GET `/api/marketplace/admin/disputes` — `src/app/api/marketplace/admin/disputes/route.ts`
- POST `/api/marketplace/admin/dropoffs/[orderId]/confirm` — `src/app/api/marketplace/admin/dropoffs/[orderId]/confirm/route.ts`
- GET `/api/marketplace/admin/dropoffs` — `src/app/api/marketplace/admin/dropoffs/route.ts`
- GET `/api/marketplace/admin/events` — `src/app/api/marketplace/admin/events/route.ts`
- GET `/api/marketplace/admin/fines` — `src/app/api/marketplace/admin/fines/route.ts`
- GET `/api/marketplace/admin/notifications` — `src/app/api/marketplace/admin/notifications/route.ts`
- POST `/api/marketplace/admin/notifications/[id]/read` — `src/app/api/marketplace/admin/notifications/[id]/read/route.ts`
- GET `/api/marketplace/admin/notifications/stream` — `src/app/api/marketplace/admin/notifications/stream/route.ts`
- GET `/api/marketplace/admin/overview` — `src/app/api/marketplace/admin/overview/route.ts`
- GET `/api/marketplace/admin/products/[productId]` — `src/app/api/marketplace/admin/products/[productId]/route.ts`
- GET `/api/marketplace/admin/products` — `src/app/api/marketplace/admin/products/route.ts`
- POST `/api/marketplace/admin/reports/[reportId]/review` — `src/app/api/marketplace/admin/reports/[reportId]/review/route.ts`
- GET `/api/marketplace/admin/reports` — `src/app/api/marketplace/admin/reports/route.ts`
- GET, PUT `/api/marketplace/admin/settings` — `src/app/api/marketplace/admin/settings/route.ts`
- POST `/api/marketplace/admin/users/[userId]/block` — `src/app/api/marketplace/admin/users/[userId]/block/route.ts`
- POST `/api/marketplace/admin/users/[userId]/disable` — `src/app/api/marketplace/admin/users/[userId]/disable/route.ts`
- GET `/api/marketplace/admin/users/[userId]` — `src/app/api/marketplace/admin/users/[userId]/route.ts`
- POST `/api/marketplace/admin/users/[userId]/unblock` — `src/app/api/marketplace/admin/users/[userId]/unblock/route.ts`
- GET `/api/marketplace/admin/users` — `src/app/api/marketplace/admin/users/route.ts`
- GET `/api/marketplace/admin/vendor-delivery/bookings` — `src/app/api/marketplace/admin/vendor-delivery/bookings/route.ts`
- POST `/api/marketplace/admin/vendor-delivery/orders/[orderId]/items/[itemId]/refund` — `src/app/api/marketplace/admin/vendor-delivery/orders/[orderId]/items/[itemId]/refund/route.ts`
- DELETE `/api/marketplace/admin/vendor-delivery/roster/[assignmentId]` — `src/app/api/marketplace/admin/vendor-delivery/roster/[assignmentId]/route.ts`
- GET, POST `/api/marketplace/admin/vendor-delivery/roster` — `src/app/api/marketplace/admin/vendor-delivery/roster/route.ts`
- GET `/api/marketplace/admin/vendor-delivery/roster/upcoming` — `src/app/api/marketplace/admin/vendor-delivery/roster/upcoming/route.ts`
- PATCH `/api/marketplace/admin/vendor-delivery/slots/[slotId]` — `src/app/api/marketplace/admin/vendor-delivery/slots/[slotId]/route.ts`
- GET, POST `/api/marketplace/admin/vendor-delivery/slots` — `src/app/api/marketplace/admin/vendor-delivery/slots/route.ts`
- POST `/api/marketplace/businesses/[id]/fines/[fineId]/initialize` — `src/app/api/marketplace/businesses/[id]/fines/[fineId]/initialize/route.ts`
- POST `/api/marketplace/businesses/[id]/fines/[fineId]/verify` — `src/app/api/marketplace/businesses/[id]/fines/[fineId]/verify/route.ts`
- GET `/api/marketplace/businesses/[id]/fines` — `src/app/api/marketplace/businesses/[id]/fines/route.ts`
- POST `/api/marketplace/businesses/[id]/orders/[orderId]/accept` — `src/app/api/marketplace/businesses/[id]/orders/[orderId]/accept/route.ts`
- POST `/api/marketplace/businesses/[id]/orders/[orderId]/drop-off` — `src/app/api/marketplace/businesses/[id]/orders/[orderId]/drop-off/route.ts`
- POST `/api/marketplace/businesses/[id]/orders/[orderId]/items/[itemId]/reject` — `src/app/api/marketplace/businesses/[id]/orders/[orderId]/items/[itemId]/reject/route.ts`
- POST `/api/marketplace/businesses/[id]/orders/[orderId]/ready` — `src/app/api/marketplace/businesses/[id]/orders/[orderId]/ready/route.ts`
- POST `/api/marketplace/businesses/[id]/orders/[orderId]/reject` — `src/app/api/marketplace/businesses/[id]/orders/[orderId]/reject/route.ts`
- GET `/api/marketplace/businesses/[id]/orders` — `src/app/api/marketplace/businesses/[id]/orders/route.ts`
- DELETE, GET, PATCH `/api/marketplace/businesses/[id]/products/[productId]` — `src/app/api/marketplace/businesses/[id]/products/[productId]/route.ts`
- GET, POST `/api/marketplace/businesses/[id]/products` — `src/app/api/marketplace/businesses/[id]/products/route.ts`
- POST `/api/marketplace/businesses/[id]/report` — `src/app/api/marketplace/businesses/[id]/report/route.ts`
- GET, PATCH `/api/marketplace/businesses/[id]` — `src/app/api/marketplace/businesses/[id]/route.ts`
- POST `/api/marketplace/businesses/[id]/verification-request` — `src/app/api/marketplace/businesses/[id]/verification-request/route.ts`
- GET `/api/marketplace/businesses/featured` — `src/app/api/marketplace/businesses/featured/route.ts`
- GET, POST `/api/marketplace/businesses` — `src/app/api/marketplace/businesses/route.ts`
- DELETE, PATCH `/api/marketplace/cart/[itemId]` — `src/app/api/marketplace/cart/[itemId]/route.ts`
- GET, POST `/api/marketplace/cart` — `src/app/api/marketplace/cart/route.ts`
- POST `/api/marketplace/checkout/cancel` — `src/app/api/marketplace/checkout/cancel/route.ts`
- POST `/api/marketplace/checkout/initialize` — `src/app/api/marketplace/checkout/initialize/route.ts`
- GET `/api/marketplace/checkout/summary` — `src/app/api/marketplace/checkout/summary/route.ts`
- POST `/api/marketplace/checkout/verify` — `src/app/api/marketplace/checkout/verify/route.ts`
- POST `/api/marketplace/deliverer/apply` — `src/app/api/marketplace/deliverer/apply/route.ts`
- POST `/api/marketplace/deliverer/bookings/[bookingId]/confirm` — `src/app/api/marketplace/deliverer/bookings/[bookingId]/confirm/route.ts`
- POST `/api/marketplace/deliverer/bookings/[bookingId]/fail-attempt` — `src/app/api/marketplace/deliverer/bookings/[bookingId]/fail-attempt/route.ts`
- POST `/api/marketplace/deliverer/deliveries/[deliveryItemId]/deliver` — `src/app/api/marketplace/deliverer/deliveries/[deliveryItemId]/deliver/route.ts`
- POST `/api/marketplace/deliverer/deliveries/[deliveryItemId]/fail-attempt` — `src/app/api/marketplace/deliverer/deliveries/[deliveryItemId]/fail-attempt/route.ts`
- POST `/api/marketplace/deliverer/deliveries/[deliveryItemId]/out-for-delivery` — `src/app/api/marketplace/deliverer/deliveries/[deliveryItemId]/out-for-delivery/route.ts`
- GET `/api/marketplace/deliverer/deliveries` — `src/app/api/marketplace/deliverer/deliveries/route.ts`
- POST `/api/marketplace/deliverer/handoffs/[handoffId]/confirm-pickup` — `src/app/api/marketplace/deliverer/handoffs/[handoffId]/confirm-pickup/route.ts`
- GET `/api/marketplace/deliverer/handoffs` — `src/app/api/marketplace/deliverer/handoffs/route.ts`
- GET `/api/marketplace/deliverer/manifest` — `src/app/api/marketplace/deliverer/manifest/route.ts`
- GET, PUT `/api/marketplace/deliverer/payout-account` — `src/app/api/marketplace/deliverer/payout-account/route.ts`
- GET `/api/marketplace/deliverer/roster` — `src/app/api/marketplace/deliverer/roster/route.ts`
- GET `/api/marketplace/deliverer/schedule` — `src/app/api/marketplace/deliverer/schedule/route.ts`
- GET `/api/marketplace/deliverer/status` — `src/app/api/marketplace/deliverer/status/route.ts`
- POST `/api/marketplace/deliverer/student-email/request-otp` — `src/app/api/marketplace/deliverer/student-email/request-otp/route.ts`
- POST `/api/marketplace/deliverer/student-email/verify-otp` — `src/app/api/marketplace/deliverer/student-email/verify-otp/route.ts`
- POST `/api/marketplace/notifications/[id]/read` — `src/app/api/marketplace/notifications/[id]/read/route.ts`
- GET `/api/marketplace/notifications` — `src/app/api/marketplace/notifications/route.ts`
- GET `/api/marketplace/notifications/stream` — `src/app/api/marketplace/notifications/stream/route.ts`
- POST `/api/marketplace/orders/[id]/dispute` — `src/app/api/marketplace/orders/[id]/dispute/route.ts`
- GET `/api/marketplace/orders` — `src/app/api/marketplace/orders/route.ts`
- GET `/api/marketplace/paystack/banks` — `src/app/api/marketplace/paystack/banks/route.ts`
- GET `/api/marketplace/paystack/resolve-account` — `src/app/api/marketplace/paystack/resolve-account/route.ts`
- GET `/api/marketplace/products/[id]` — `src/app/api/marketplace/products/[id]/route.ts`
- GET `/api/marketplace/search/products` — `src/app/api/marketplace/search/products/route.ts`
- GET `/api/marketplace/settings` — `src/app/api/marketplace/settings/route.ts`
- POST `/api/marketplace/uploads` — `src/app/api/marketplace/uploads/route.ts`
- DELETE, GET, PUT `/api/marketplace/vendor/[id]/capacity` — `src/app/api/marketplace/vendor/[id]/capacity/route.ts`
- POST `/api/marketplace/vendor/[id]/orders/[orderId]/fail` — `src/app/api/marketplace/vendor/[id]/orders/[orderId]/fail/route.ts`
- POST `/api/marketplace/vendor/[id]/orders/[orderId]/ready` — `src/app/api/marketplace/vendor/[id]/orders/[orderId]/ready/route.ts`
- GET `/api/marketplace/vendor/[id]/orders` — `src/app/api/marketplace/vendor/[id]/orders/route.ts`
- DELETE, POST `/api/marketplace/vendor/[id]/pause` — `src/app/api/marketplace/vendor/[id]/pause/route.ts`
- DELETE, GET, PATCH `/api/marketplace/vendor/[id]/products/[productId]` — `src/app/api/marketplace/vendor/[id]/products/[productId]/route.ts`
- GET, POST `/api/marketplace/vendor/[id]/products` — `src/app/api/marketplace/vendor/[id]/products/route.ts`
- GET, PATCH `/api/marketplace/vendor/[id]/profile` — `src/app/api/marketplace/vendor/[id]/profile/route.ts`
- GET `/api/marketplace/vendor/[id]` — `src/app/api/marketplace/vendor/[id]/route.ts`
- DELETE, PUT `/api/marketplace/vendor/[id]/schedule/dates` — `src/app/api/marketplace/vendor/[id]/schedule/dates/route.ts`
- GET, PUT `/api/marketplace/vendor/[id]/schedule` — `src/app/api/marketplace/vendor/[id]/schedule/route.ts`
- DELETE, PATCH `/api/marketplace/vendor/[id]/sides/[sideId]` — `src/app/api/marketplace/vendor/[id]/sides/[sideId]/route.ts`
- GET, POST `/api/marketplace/vendor/[id]/sides` — `src/app/api/marketplace/vendor/[id]/sides/route.ts`
- POST `/api/marketplace/vendor/apply` — `src/app/api/marketplace/vendor/apply/route.ts`
- GET `/api/marketplace/vendor/featured` — `src/app/api/marketplace/vendor/featured/route.ts`
- GET `/api/marketplace/vendor/popular-items` — `src/app/api/marketplace/vendor/popular-items/route.ts`
- DELETE, PATCH `/api/marketplace/vendor-cart/[itemId]` — `src/app/api/marketplace/vendor-cart/[itemId]/route.ts`
- GET, POST `/api/marketplace/vendor-cart` — `src/app/api/marketplace/vendor-cart/route.ts`
- POST `/api/marketplace/vendor-checkout/initialize` — `src/app/api/marketplace/vendor-checkout/initialize/route.ts`
- GET `/api/marketplace/vendor-checkout/summary` — `src/app/api/marketplace/vendor-checkout/summary/route.ts`
- GET `/api/marketplace/vendor-delivery/slots` — `src/app/api/marketplace/vendor-delivery/slots/route.ts`

## Feature files

- `src/features/marketplace/admin/businesses/[businessId]/pricing/Financials.tsx`
- `src/features/marketplace/admin/businesses/[businessId]/pricing/views/PageView.tsx`
- `src/features/marketplace/admin/businesses/[businessId]/views/PageView.tsx`
- `src/features/marketplace/admin/businesses/views/PageView.tsx`
- `src/features/marketplace/admin/components/AdminMainMenu.tsx`
- `src/features/marketplace/admin/components/PaginationControls.tsx`
- `src/features/marketplace/admin/deliverers/assignments/views/PageView.tsx`
- `src/features/marketplace/admin/deliverers/views/PageView.tsx`
- `src/features/marketplace/admin/deliveries/assign/views/PageView.tsx`
- `src/features/marketplace/admin/deliveries/businesses/assign/views/PageView.tsx`
- `src/features/marketplace/admin/deliveries/businesses/views/PageView.tsx`
- `src/features/marketplace/admin/deliveries/components/AssignmentManager.tsx`
- `src/features/marketplace/admin/deliveries/components/DeliveryNavigation.tsx`
- `src/features/marketplace/admin/deliveries/vendors/views/PageView.tsx`
- `src/features/marketplace/admin/deliveries/views/Layout.tsx`
- `src/features/marketplace/admin/deliveries/views/PageView.tsx`
- `src/features/marketplace/admin/delivery-operations/views/PageView.tsx`
- `src/features/marketplace/admin/delivery-roster/components/CellEditor.tsx`
- `src/features/marketplace/admin/delivery-roster/components/DateView.tsx`
- `src/features/marketplace/admin/delivery-roster/components/DeliveryRosterManager.tsx`
- `src/features/marketplace/admin/delivery-roster/components/ImpactConfirm.tsx`
- `src/features/marketplace/admin/delivery-roster/components/RosterGrid.tsx`
- `src/features/marketplace/admin/delivery-roster/components/RosterSettings.tsx`
- `src/features/marketplace/admin/delivery-roster/components/roster-types.ts`
- `src/features/marketplace/admin/delivery-roster/components/useRosterChange.ts`
- `src/features/marketplace/admin/delivery-roster/views/PageView.tsx`
- `src/features/marketplace/admin/disputes/views/PageView.tsx`
- `src/features/marketplace/admin/dropoffs/views/PageView.tsx`
- `src/features/marketplace/admin/events/views/PageView.tsx`
- `src/features/marketplace/admin/fines/views/PageView.tsx`
- `src/features/marketplace/admin/products/[productId]/views/PageView.tsx`
- `src/features/marketplace/admin/products/views/PageView.tsx`
- `src/features/marketplace/admin/reports/views/PageView.tsx`
- `src/features/marketplace/admin/settings/views/PageView.tsx`
- `src/features/marketplace/admin/users/[userId]/views/PageView.tsx`
- `src/features/marketplace/admin/users/views/PageView.tsx`
- `src/features/marketplace/admin/vendor-delivery/views/PageView.tsx`
- `src/features/marketplace/admin/verifications/views/PageView.tsx`
- `src/features/marketplace/admin/views/Layout.tsx`
- `src/features/marketplace/admin/views/PageView.tsx`
- `src/features/marketplace/business/[id]/analytics/views/PageView.tsx`
- `src/features/marketplace/business/[id]/orders/views/PageView.tsx`
- `src/features/marketplace/business/[id]/products/[productId]/edit/views/PageView.tsx`
- `src/features/marketplace/business/[id]/products/create/views/PageView.tsx`
- `src/features/marketplace/business/[id]/products/views/PageView.tsx`
- `src/features/marketplace/business/[id]/views/Layout.tsx`
- `src/features/marketplace/business/[id]/views/PageView.tsx`
- `src/features/marketplace/business/components/BankDetailsFields.tsx`
- `src/features/marketplace/business/components/BusinessApprovalGate.tsx`
- `src/features/marketplace/business/components/BusinessContext.tsx`
- `src/features/marketplace/business/components/BusinessSidebar.tsx`
- `src/features/marketplace/business/components/DashboardProductCard.tsx`
- `src/features/marketplace/business/components/DeliveryDaysField.tsx`
- `src/features/marketplace/business/components/DropoffActionPanel.tsx`
- `src/features/marketplace/business/components/GetVerifiedSection.tsx`
- `src/features/marketplace/business/components/ImageUploadField.tsx`
- `src/features/marketplace/business/components/ProductForm.tsx`
- `src/features/marketplace/business/components/ProductImagesField.tsx`
- `src/features/marketplace/business/components/VariantOptionsEditor.tsx`
- `src/features/marketplace/business/components/useBusinessDetail.ts`
- `src/features/marketplace/business/create/views/PageView.tsx`
- `src/features/marketplace/customer/checkout/components/loadPaystackScript.ts`
- `src/features/marketplace/customer/checkout/components/paystackCheckout.ts`
- `src/features/marketplace/customer/checkout/views/PageView.tsx`
- `src/features/marketplace/customer/explore/views/PageView.tsx`
- `src/features/marketplace/customer/orders/views/PageView.tsx`
- `src/features/marketplace/customer/vendor-checkout/components/DeliveryDatePicker.tsx`
- `src/features/marketplace/customer/vendor-checkout/views/PageView.tsx`
- `src/features/marketplace/customer/views/PageView.tsx`
- `src/features/marketplace/deliverer/apply/views/PageView.tsx`
- `src/features/marketplace/deliverer/components/DeliveryCards.tsx`
- `src/features/marketplace/deliverer/components/PayoutAccountSection.tsx`
- `src/features/marketplace/deliverer/components/ScheduleOverview.tsx`
- `src/features/marketplace/deliverer/components/delivery-panels.ts`
- `src/features/marketplace/deliverer/components/offline-code-queue.ts`
- `src/features/marketplace/deliverer/views/PageView.tsx`
- `src/features/marketplace/shared/components/FilterDropdown.tsx`
- `src/features/marketplace/shared/components/Hero.tsx`
- `src/features/marketplace/shared/components/MarketplaceCartDrawer.tsx`
- `src/features/marketplace/shared/components/MarketplaceComingSoon.tsx`
- `src/features/marketplace/shared/components/MarketplaceFooter.tsx`
- `src/features/marketplace/shared/components/MarketplaceNavbar.tsx`
- `src/features/marketplace/shared/components/MarketplacePageShell.tsx`
- `src/features/marketplace/shared/components/MyTradeDropdown.tsx`
- `src/features/marketplace/shared/components/NotificationDropdown.tsx`
- `src/features/marketplace/shared/components/NotificationProvider.tsx`
- `src/features/marketplace/shared/components/ProductCard.tsx`
- `src/features/marketplace/shared/components/ProductDetailModal.tsx`
- `src/features/marketplace/shared/components/ProductGrid.tsx`
- `src/features/marketplace/shared/components/SkillCard.tsx`
- `src/features/marketplace/shared/components/SpotlightCard.tsx`
- `src/features/marketplace/shared/components/group-vendor-cart.ts`
- `src/features/marketplace/shared/components/marketplace-features.ts`
- `src/features/marketplace/shared/components/search-params.ts`
- `src/features/marketplace/shared/components/use-dropdown.ts`
- `src/features/marketplace/shared/components/use-load.ts`
- `src/features/marketplace/shared/components/useCart.ts`
- `src/features/marketplace/shared/components/useVendorCart.ts`
- `src/features/marketplace/shared/layouts/marketplace.css`
- `src/features/marketplace/shared/layouts/views/Layout.tsx`
- `src/features/marketplace/vendor/[id]/views/PageView.tsx`
- `src/features/marketplace/vendor/apply/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/orders/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/products/[productId]/edit/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/products/create/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/products/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/sides/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/views/Layout.tsx`
- `src/features/marketplace/vendor/dashboard/[id]/views/PageView.tsx`
- `src/features/marketplace/vendor/dashboard/components/DeliveryScheduleSection.tsx`
- `src/features/marketplace/vendor/dashboard/components/VendorApprovalGate.tsx`
- `src/features/marketplace/vendor/dashboard/components/VendorContext.tsx`
- `src/features/marketplace/vendor/dashboard/components/VendorSidebar.tsx`

## Backend files

- `src/services/marketplace/admin/approve-business.ts`
- `src/services/marketplace/admin/block-business.ts`
- `src/services/marketplace/admin/block-user.ts`
- `src/services/marketplace/admin/get-business-detail-for-admin.ts`
- `src/services/marketplace/admin/get-overview-stats.ts`
- `src/services/marketplace/admin/get-product-detail-for-admin.ts`
- `src/services/marketplace/admin/get-user-detail.ts`
- `src/services/marketplace/admin/list-businesses-for-admin.ts`
- `src/services/marketplace/admin/list-disputed-orders.ts`
- `src/services/marketplace/admin/list-fines.ts`
- `src/services/marketplace/admin/list-order-events.ts`
- `src/services/marketplace/admin/list-products-for-admin.ts`
- `src/services/marketplace/admin/list-reports.ts`
- `src/services/marketplace/admin/reject-business.ts`
- `src/services/marketplace/admin/reject-verification-request.ts`
- `src/services/marketplace/admin/resolve-dispute.ts`
- `src/services/marketplace/admin/review-report.ts`
- `src/services/marketplace/admin/roster/manage-roster.ts`
- `src/services/marketplace/admin/search-users.ts`
- `src/services/marketplace/admin/shared/log-admin-action.ts`
- `src/services/marketplace/admin/shared/marketplace-settings.ts`
- `src/services/marketplace/admin/shared/pagination.ts`
- `src/services/marketplace/admin/unblock-business.ts`
- `src/services/marketplace/admin/vendor-delivery/list-vendor-bookings.ts`
- `src/services/marketplace/admin/vendor-delivery/manage-vendor-slots.ts`
- `src/services/marketplace/admin/vendor-delivery/refund-vendor-item.ts`
- `src/services/marketplace/admin/verify-business.ts`
- `src/services/marketplace/business/business-ownership.service.ts`
- `src/services/marketplace/business/create-business.ts`
- `src/services/marketplace/business/get-business-detail.ts`
- `src/services/marketplace/business/get-featured-businesses.ts`
- `src/services/marketplace/business/list-user-businesses.ts`
- `src/services/marketplace/business/owner-dashboard-path.ts`
- `src/services/marketplace/business/report-business.ts`
- `src/services/marketplace/business/request-verification.ts`
- `src/services/marketplace/business/shared/business-fields.ts`
- `src/services/marketplace/business/update-business.ts`
- `src/services/marketplace/cart/add-to-cart.ts`
- `src/services/marketplace/cart/get-cart-for-user.ts`
- `src/services/marketplace/cart/remove-cart-item.ts`
- `src/services/marketplace/cart/shared/cart-mappers.ts`
- `src/services/marketplace/cart/update-cart-item-quantity.ts`
- `src/services/marketplace/checkout/confirm-payment-by-reference.ts`
- `src/services/marketplace/checkout/create-orders-for-checkout.ts`
- `src/services/marketplace/checkout/ensure-checkout-payment.ts`
- `src/services/marketplace/checkout/get-checkout-summary.ts`
- `src/services/marketplace/checkout/load-owned-checkout-payment.ts`
- `src/services/marketplace/checkout/notify-order-paid.ts`
- `src/services/marketplace/checkout/reconcile-checkout-payment.ts`
- `src/services/marketplace/checkout/reconcile-user-pending-checkouts.ts`
- `src/services/marketplace/checkout/release-checkout-reservation.ts`
- `src/services/marketplace/checkout/run-checkout-reconcile-sweep.ts`
- `src/services/marketplace/checkout/shared/checkout-background.ts`
- `src/services/marketplace/checkout/shared/checkout-payment-config.ts`
- `src/services/marketplace/checkout/shared/empty-cart-error.ts`
- `src/services/marketplace/checkout/shared/payment-log.ts`
- `src/services/marketplace/checkout/shared/service-fee.ts`
- `src/services/marketplace/checkout/shared/stock-reservation.ts`
- `src/services/marketplace/deliverer/apply-for-deliverer.ts`
- `src/services/marketplace/deliverer/approve-deliverer.ts`
- `src/services/marketplace/deliverer/get-deliverer-state.ts`
- `src/services/marketplace/deliverer/list-deliverer-applications.ts`
- `src/services/marketplace/deliverer/list-my-roster.ts`
- `src/services/marketplace/deliverer/list-my-schedule.ts`
- `src/services/marketplace/deliverer/payout-account.ts`
- `src/services/marketplace/deliverer/reject-deliverer-application.ts`
- `src/services/marketplace/deliverer/request-student-email-otp.ts`
- `src/services/marketplace/deliverer/require-approved-deliverer.ts`
- `src/services/marketplace/deliverer/suspend-deliverer.ts`
- `src/services/marketplace/deliverer/verify-student-email-otp.ts`
- `src/services/marketplace/delivery-roster/assign-planned.ts`
- `src/services/marketplace/delivery-roster/central-scheduling.ts`
- `src/services/marketplace/delivery-roster/delivery-overview.ts`
- `src/services/marketplace/delivery-roster/delivery-plans.ts`
- `src/services/marketplace/delivery-roster/overflow-notifications.ts`
- `src/services/marketplace/delivery-roster/roster-capacity.ts`
- `src/services/marketplace/delivery-roster/roster-changes.ts`
- `src/services/marketplace/delivery-roster/roster-resolution.ts`
- `src/services/marketplace/delivery-roster/roster-slots.ts`
- `src/services/marketplace/delivery-roster/roster-views.ts`
- `src/services/marketplace/delivery-roster/shared/roster-calendar.ts`
- `src/services/marketplace/delivery/assign-delivery.ts`
- `src/services/marketplace/delivery/confirm-delivery.ts`
- `src/services/marketplace/delivery/confirm-pickup.ts`
- `src/services/marketplace/delivery/confirm-seller-dropoff.ts`
- `src/services/marketplace/delivery/dropoff-deadline.service.ts`
- `src/services/marketplace/delivery/estimated-delivery.service.ts`
- `src/services/marketplace/delivery/get-inventory-snapshot.ts`
- `src/services/marketplace/delivery/list-assigned-delivery-items.ts`
- `src/services/marketplace/delivery/list-deliverer-assignments.ts`
- `src/services/marketplace/delivery/list-pending-dropoffs.ts`
- `src/services/marketplace/delivery/list-pending-handoffs.ts`
- `src/services/marketplace/delivery/list-ready-items.ts`
- `src/services/marketplace/delivery/mark-out-for-delivery.ts`
- `src/services/marketplace/delivery/otp.ts`
- `src/services/marketplace/delivery/report-failed-attempt.ts`
- `src/services/marketplace/delivery/run-delivery-retry-sweep.ts`
- `src/services/marketplace/delivery/send-daily-schedule-emails.ts`
- `src/services/marketplace/delivery/send-pickup-deadline-reminders.ts`
- `src/services/marketplace/delivery/shared/complete-delivered-item.ts`
- `src/services/marketplace/delivery/shared/ready-item-filter.ts`
- `src/services/marketplace/delivery/shared/require-delivery-item.ts`
- `src/services/marketplace/escrow/calculate-item-payout.ts`
- `src/services/marketplace/escrow/mark-item-eligible-for-payout.ts`
- `src/services/marketplace/escrow/refund-order-item.ts`
- `src/services/marketplace/fines/confirm-fine-payment.ts`
- `src/services/marketplace/fines/initialize-fine-payment.ts`
- `src/services/marketplace/fines/issue-late-delivery-fine.ts`
- `src/services/marketplace/fines/list-business-fines.ts`
- `src/services/marketplace/fines/refresh-delivery-restriction.ts`
- `src/services/marketplace/fines/shared/constants.ts`
- `src/services/marketplace/fines/verify-fine-payment.ts`
- `src/services/marketplace/notifications/email-outbox.ts`
- `src/services/marketplace/notifications/email.service.ts`
- `src/services/marketplace/notifications/notification.service.ts`
- `src/services/marketplace/notifications/sse-broadcaster.ts`
- `src/services/marketplace/order/accept-order.ts`
- `src/services/marketplace/order/dispute-order.ts`
- `src/services/marketplace/order/initiate-order-dropoff.ts`
- `src/services/marketplace/order/list-buyer-orders.ts`
- `src/services/marketplace/order/list-seller-orders.ts`
- `src/services/marketplace/order/mark-order-ready.ts`
- `src/services/marketplace/order/recompute-order-delivery-outcome.ts`
- `src/services/marketplace/order/record-order-event.ts`
- `src/services/marketplace/order/reject-order-item.ts`
- `src/services/marketplace/order/reject-order.ts`
- `src/services/marketplace/order/run-seller-response-sweep.ts`
- `src/services/marketplace/order/seller-order-sections.service.ts`
- `src/services/marketplace/order/shared/db.ts`
- `src/services/marketplace/order/shared/paid-order.ts`
- `src/services/marketplace/payment/handle-paystack-event.ts`
- `src/services/marketplace/payment/is-valid-paystack-signature.ts`
- `src/services/marketplace/payment/list-banks.ts`
- `src/services/marketplace/payment/resolve-account.ts`
- `src/services/marketplace/payout/process-item-payout.ts`
- `src/services/marketplace/payout/run-payout-sweep.ts`
- `src/services/marketplace/pricing/business-pricing.ts`
- `src/services/marketplace/product-market/data.ts`
- `src/services/marketplace/product/create-product.ts`
- `src/services/marketplace/product/delete-product.ts`
- `src/services/marketplace/product/get-owned-product-detail.ts`
- `src/services/marketplace/product/get-public-product-detail.ts`
- `src/services/marketplace/product/list-business-products.ts`
- `src/services/marketplace/product/search-products.ts`
- `src/services/marketplace/product/shared/product-images.ts`
- `src/services/marketplace/product/shared/product-mappers.ts`
- `src/services/marketplace/product/shared/product-variants.ts`
- `src/services/marketplace/product/update-product.ts`
- `src/services/marketplace/shared/categories.ts`
- `src/services/marketplace/shared/types.ts`
- `src/services/marketplace/skills-market/data.ts`
- `src/services/marketplace/uploads/upload.service.ts`
- `src/services/marketplace/vendor-cart/add-to-vendor-cart.ts`
- `src/services/marketplace/vendor-cart/get-vendor-cart-for-user.ts`
- `src/services/marketplace/vendor-cart/shared/vendor-cart-mappers.ts`
- `src/services/marketplace/vendor-cart/update-vendor-cart-item-quantity.ts`
- `src/services/marketplace/vendor-checkout/calculate-vendor-checkout-summary.ts`
- `src/services/marketplace/vendor-checkout/create-vendor-orders-for-checkout.ts`
- `src/services/marketplace/vendor-checkout/shared/vendor-fees.ts`
- `src/services/marketplace/vendor-delivery/deliverer-arrival.ts`
- `src/services/marketplace/vendor-delivery/dispute-window-sweep.ts`
- `src/services/marketplace/vendor-delivery/handover/admin-operations.ts`
- `src/services/marketplace/vendor-delivery/handover/booking-delivery.ts`
- `src/services/marketplace/vendor-delivery/handover/delivery-deadline.ts`
- `src/services/marketplace/vendor-delivery/handover/handover-code.ts`
- `src/services/marketplace/vendor-delivery/handover/manifest.ts`
- `src/services/marketplace/vendor-delivery/handover/overdue-confirmations.ts`
- `src/services/marketplace/vendor-delivery/handover/shift.ts`
- `src/services/marketplace/vendor-delivery/handover/submit-delivery-code.ts`
- `src/services/marketplace/vendor-delivery/is-slot-bookable.ts`
- `src/services/marketplace/vendor-delivery/payout/process-deliverer-payout.ts`
- `src/services/marketplace/vendor-delivery/payout/run-deliverer-payout-sweep.ts`
- `src/services/marketplace/vendor-delivery/slot-briefing.ts`
- `src/services/marketplace/vendor-delivery/validate-delivery-date.ts`
- `src/services/marketplace/vendor/capacity/manage-vendor-capacity.ts`
- `src/services/marketplace/vendor/capacity/resolve-vendor-capacity.ts`
- `src/services/marketplace/vendor/capacity/vendor-delivery-schedule.ts`
- `src/services/marketplace/vendor/create-vendor-application.ts`
- `src/services/marketplace/vendor/get-featured-vendors.ts`
- `src/services/marketplace/vendor/get-popular-vendor-items.ts`
- `src/services/marketplace/vendor/get-vendor-profile.ts`
- `src/services/marketplace/vendor/get-vendor-storefront.ts`
- `src/services/marketplace/vendor/order/list-vendor-orders.ts`
- `src/services/marketplace/vendor/order/mark-vendor-order-failed.ts`
- `src/services/marketplace/vendor/order/mark-vendor-order-ready.ts`
- `src/services/marketplace/vendor/pause-vendor.ts`
- `src/services/marketplace/vendor/product/vendor-product.service.ts`
- `src/services/marketplace/vendor/shared/require-owned-vendor.ts`
- `src/services/marketplace/vendor/side/side.service.ts`
- `src/services/marketplace/vendor/update-vendor-profile.ts`
