# Security Specification: Smart Expense Assistant

## 1. Data Invariants
1. **Strict Ownership**: Every `UserProfile` document at `/users/{userId}` can only be read, created, or updated by `request.auth.uid == userId` with a verified email. Listing `/users` is strictly denied (`allow list: if false`) to isolate PII (`email`).
2. **Transaction Isolation**: Every `Transaction` document at `/transactions/{transactionId}` must have `userId == request.auth.uid`. Reads (`get` and `list`), updates, and deletes are strictly restricted to documents where `existing().userId == request.auth.uid`.
3. **Immutable Ownership & Temporal Integrity**: `uid`, `userId`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time` on creation, and `updatedAt` must equal `request.time` on updates.
4. **Bounded Schema & Value Safety**: All strings enforce explicit `.size()` bounds, amounts must be positive numbers `> 0 && <= 100000000`, dates must match `^[0-9]{4}-[0-9]{2}-[0-9]{2}$`, and categories/types/paymentMethods must belong to strict allowlists. Shadow fields are blocked via `hasAll` + `hasOnly` and `affectedKeys().hasOnly(...)`.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Read**: `GET /transactions/tx1` with `auth = null`.
2. **Cross-User Profile Read (PII Leak)**: `GET /users/victimUid` signed in as `attackerUid`.
3. **User Collection Enumeration**: `LIST /users` signed in as any user.
4. **Unverified Email Write**: `CREATE /transactions/tx1` where `request.auth.token.email_verified == false`.
5. **Identity Spoofing on Create**: `CREATE /transactions/tx1` with `userId: "victimUid"` while signed in as `attackerUid`.
6. **Shadow / Ghost Field Injection**: `CREATE /users/attackerUid` including extra field `isAdmin: true`.
7. **Immutable Field Tampering**: `UPDATE /transactions/tx1` attempting to alter `userId` or `createdAt`.
8. **Forged Timestamp**: `CREATE /transactions/tx1` with client-supplied past `createdAt` instead of server `request.time`.
9. **ID Poisoning**: `CREATE /transactions/invalid$id!with/slashes` or >128 char document ID.
10. **Denial-of-Wallet Oversized String**: `CREATE /transactions/tx1` with 10,000-character `description`.
11. **Negative / Zero / Non-Numeric Amount**: `CREATE /transactions/tx1` with `amount: -500` or `amount: "100"`.
12. **Unfiltered List Query Scraping**: `LIST /transactions` without `where('userId', '==', auth.uid)` (rejected because rule checks `resource.data.userId == request.auth.uid`).
