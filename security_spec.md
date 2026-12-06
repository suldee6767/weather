# Firestore Security Specification (Phase 0)

## Data Invariants

1. **Identity Isolation**: A `users/{userId}` document can only be read, created, updated, or deleted by the authenticated, email-verified user whose `request.auth.uid == userId`. No blanket `list` is permitted on `/users`.
2. **Owner Field Integrity**: Both `UserPreferences` (`users/{userId}`) and `AirSnapshot` (`users/{userId}/snapshots/{snapshotId}`) must have `ownerId == request.auth.uid` on creation, and `ownerId` and `createdAt` are immutable on update.
3. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must equal `request.time` (server timestamp).
4. **Strict Keys & Volumetric Bounds**: Incoming documents must match exact allowlisted keys (`hasAll` + `hasOnly`), bounded string lengths (`bgGradient.size() <= 200`, `stationName.size() <= 80`, `level.size() <= 40`), enum constraints (`theme in ['light', 'dark']`, `lang in ['mn', 'en']`, `unit in ['C', 'F']`), and valid numeric ranges (`avgAqi >= 0 && avgAqi <= 999`, `pm25 >= 0 && pm25 <= 2000`).
5. **Path Hardening**: All document IDs (`userId`, `snapshotId`) must satisfy `isValidId()` (`^[a-zA-Z0-9_-]+$` and length `<= 128`).
6. **Master Gate on Subcollections**: Creating or listing `/users/{userId}/snapshots/{snapshotId}` requires `isOwner(userId)` and `exists(/databases/$(database)/documents/users/$(userId))`.

## Dirty Dozen Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated read/write** on `/users/userA` (`request.auth == null`).
2. **Unverified email write** (`request.auth.uid == 'userA'`, `email_verified: false`).
3. **Cross-user read/write** (`userB` attempting to read or write `/users/userA`).
4. **Owner ID spoofing on create** (`/users/userA` with `{ ownerId: 'userB', ... }`).
5. **Shadow / ghost field injection** (`/users/userA` with `{ ..., isAdmin: true }`).
6. **Blanket collection listing** (`list` on `/users`).
7. **Invalid enum value** (`/users/userA` with `theme: 'neon'`).
8. **Oversized gradient string** (`/users/userA` with `bgGradient` > 200 chars).
9. **Client-forged timestamp** (`/users/userA` with `createdAt` != `request.time`).
10. **Immutable field mutation on update** (changing `ownerId` or `createdAt` on `/users/userA`).
11. **ID poisoning** (document ID containing invalid chars like `user$bad` or > 128 chars).
12. **Orphaned or out-of-range snapshot** (`/users/userA/snapshots/snap1` with `avgAqi: -50` or without parent `/users/userA` existing).
