# Firestore Security Specification (Phase 0)

## Data Invariants

1. **Identity Isolation**: A `users/{userId}` document can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`. No blanket `list` is permitted on `/users`.
2. **Owner Field Integrity**: Both `UserPreferences` (`users/{userId}`) and `AirSnapshot` (`users/{userId}/snapshots/{snapshotId}`) must have `ownerId == request.auth.uid` on creation, and `ownerId` and `createdAt` are immutable on update.
3. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must equal `request.time` (server timestamp). `insights/{insightId}` `createdAt` must equal `request.time` on creation.
4. **Strict Keys & Volumetric Bounds**: Incoming documents must match exact allowlisted keys (`hasAll` + `hasOnly`), bounded string lengths (`bgGradient.size() <= 200`, `stationName.size() <= 80`, `level.size() <= 40`, `text.size() <= 2000`), enum constraints (`theme in ['light', 'dark']`, `lang in ['mn', 'en']`, `unit in ['C', 'F']`, `insights.level in ['Сайн', 'Дунд', 'Мэдрэмтгий бүлэгт муу', 'Муу', 'Маш муу', 'Аюултай']`), and valid numeric ranges (`avgAqi >= 0 && avgAqi <= 999`, `pm25 >= 0 && pm25 <= 2000`).
5. **Path Hardening**: All document IDs (`userId`, `snapshotId`) must satisfy `isValidId()` (`^[a-zA-Z0-9_-]+$` and length `<= 128`). `insights/{insightId}` must satisfy `isValidInsightId()` (`^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{2}-.+$`, length `<= 160`, no `/`). `cache/{docId}` only permits `docId == 'latest'`.
6. **Master Gate on Subcollections**: Creating or listing `/users/{userId}/snapshots/{snapshotId}` requires `isOwner(userId)` and `exists(/databases/$(database)/documents/users/$(userId))`.
7. **Immutable Insights & No Collection Listing**: `insights/{insightId}` forbids `list`, `update`, and `delete` so hourly AI insights cannot be overwritten, deleted, or scraped.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated read/write** on `/users/userA` (`request.auth == null`).
2. **Unverified email write** (`request.auth.uid == 'userA'`, `email_verified: false`).
3. **Cross-user read/write** (`userB` attempting to read or write `/users/userA`).
4. **Owner ID spoofing on create** (`/users/userA` with `{ ownerId: 'userB', ... }`).
5. **Shadow / ghost field injection** (`/users/userA` with `{ ..., isAdmin: true }`, or `/insights/...` with extra fields).
6. **Blanket collection listing** (`list` on `/users`, `/cache`, or `/insights`).
7. **Invalid enum value** (`/users/userA` with `theme: 'neon'`, or `/insights/...` with invalid `level`).
8. **Oversized string** (`/users/userA` with `bgGradient` > 200 chars, or `/insights/...` with `text` > 2000 chars).
9. **Client-forged timestamp** (`/users/userA` or `/insights/...` with `createdAt` != `request.time`).
10. **Immutable mutation** (changing `ownerId`/`createdAt` on `/users/userA`, or updating/deleting `/insights/...` as non-admin).
11. **ID poisoning** (document ID containing invalid chars like `user$bad` or malformed `insightId` not starting with `YYYY-MM-DD-HH-`).
12. **Orphaned or out-of-range record** (`/users/userA/snapshots/snap1` with `avgAqi: -50`, or `/cache/other` write).
13. **Self-assigned admin escalation** (non-admin creating `/admins/userA`, or unverified user spoofing admin email without `email_verified == true`).
14. **Admin roster tamper** (mismatched `uid != adminId`, forged `addedBy`, or deleting primary bootstrapped admin `LhAXQ1Bj1BXYXajzH8dAx7NnhsY2`).
15. **Non-admin product mutation** (regular signed-in user or anonymous visitor creating, updating, or deleting `/products/{productId}`).
16. **Inactive product scraping & XSS URL injection** (non-admin reading/listing `active == false` products, or injecting `javascript:`/`data:` schemes in `imageUrl`/`buyUrl`, oversized strings, or forged `createdBy`/`createdAt`).
