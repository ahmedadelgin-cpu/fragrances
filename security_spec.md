# Security Specification — LUXURY SCENT Orders & Tracking

## 1. Data Invariants
1. **PII Isolation**: Full customer orders (`/orders/{orderId}` containing `customerPhone`, `customerAddress`, `customerName`) are NEVER readable (`get` or `list`) by unauthenticated visitors or non-admin users. Only verified factory admins (`isAdmin()`) may read, list, update, or delete `/orders`.
2. **Atomic Split Projection**: Every customer checkout (`create`) must atomically create `/orders/{orderId}`, `/orderTrackings/{orderId}` (non-PII tracking view), and `/phoneLookups/{phoneKey}` (pointer containing only `latestOrderId` + `updatedAt`) in the same batch (`existsAfter`).
3. **No Public Collection Enumeration**: Neither `/orderTrackings` nor `/phoneLookups` allows `list`. Customers can only `get` a single tracking record by exact `orderId` or exact `phoneKey`.
4. **Initial State & Immutability**: Newly created orders must enforce `status == 'جديد في الانتظار'`, `factoryNotes == ''`, and `createdAt == request.time`, `updatedAt == request.time`. Only `isAdmin()` can transition `status` or modify `factoryNotes`, and `id` + `createdAt` remain immutable.
5. **Bounded Payloads**: Every string field enforces `.size()` limits, `items` is bounded (`size() >= 1 && size() <= 50`), and path IDs enforce `^[a-zA-Z0-9_\-]+$` (`<= 128`).

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)
1. Unauthenticated `list` on `/orders` to scrape customer phones and addresses.
2. Unauthenticated `get` on `/orders/ORD-100001` to read customer PII.
3. Unauthenticated `list` on `/orderTrackings` or `/phoneLookups` to enumerate orders.
4. Customer `create` on `/orders/ORD-100001` with `status: "تم التسليم"` (state shortcutting).
5. Customer `create` on `/orders/ORD-100001` with a ghost field `isAdmin: true` (shadow field injection).
6. Customer `create` on `/orders/ORD-100001` without an atomic `/orderTrackings/ORD-100001` write (orphan write).
7. Customer `create` with backdated `createdAt` timestamp instead of `request.time`.
8. Unauthenticated `update` on `/orders/ORD-100001` or `/orderTrackings/ORD-100001` to alter status/total.
9. Signed-in non-admin user with unverified email (`email_verified: false`) attempting admin read/update.
10. Over-sized `notes` string (`> 500` chars) or `items` list (`> 50` items or empty `[]`) causing resource exhaustion.
11. Path poisoning with invalid `orderId` (`../etc` or `> 128` chars).
12. Hijacking `/phoneLookups/phone_01012345678` to point `latestOrderId` to an already-existing order ID instead of a newly created order.
