# Security Specification: ShopeeFake (Food Delivery)

## Data Invariants
1. An Order must belong to a valid User ID.
2. A User Profile can only be modified by the owner.
3. Order status can only transition forward (ORDERED -> PREPARING -> DELIVERING -> DELIVERED).
4. Terminal states (DELIVERED, CANCELLED) cannot be changed.
5. Users can only read their own orders.
6. Admins have full access to management.

## The "Dirty Dozen" Payloads
1. **Identity Spoofing**: Attempting to create an order with another user's `userId`.
2. **State Shortcutting**: Attempting to update an order status from `ORDERED` directly to `DELIVERED`.
3. **Ghost Field Injection**: Adding an `isAdmin: true` field to a user profile update.
4. **Email Hijacking**: Changing the `userEmail` of an existing order to take ownership.
5. **Unauthorized Status Update**: A user trying to cancel an order that is already `DELIVERING`.
6. **Price Tampering**: Updating `totalPrice` after an order has been created.
7. **Resource Poisoning**: Using a 1MB string for the `userAddress` field.
8. **ID Poisoning**: Using `/orders/../users/admin` as a document ID.
9. **Terminal State Break**: Attempting to change an `ORDERED` order that is already `CANCELLED`.
10. **Admin Escalation**: A regular user trying to write to the `/admins/` collection.
11. **PII Leak**: A user trying to read another user's profile which contains `phone` and `address`.
12. **Batch Inconsistency**: Updating an order status without the corresponding relational verification.

## Test Runner (firestore.rules.test.ts)
```typescript
// This file would contain tests using @firebase/rules-unit-testing
// to ensure all the above payloads are correctly rejected.
```
