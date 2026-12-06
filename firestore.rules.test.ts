/**
 * Verification specification for Firestore Security Rules (Dirty Dozen Payloads).
 * Validates that every adversarial payload violates at least one enforced rule gate.
 */

export interface DirtyPayloadCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_CASES: DirtyPayloadCase[] = [
  {
    id: 1,
    name: 'Unauthenticated access',
    path: '/users/userA',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'isSignedIn() requires request.auth != null',
  },
  {
    id: 2,
    name: 'Unverified email write',
    path: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isVerifiedUser() requires request.auth.token.email_verified == true',
  },
  {
    id: 3,
    name: 'Cross-user preferences read',
    path: '/users/userA',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'isOwner(userId) requires request.auth.uid == userId',
  },
  {
    id: 4,
    name: 'Owner ID spoofing on create',
    path: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidUserPreferences checks data.ownerId == request.auth.uid',
  },
  {
    id: 5,
    name: 'Shadow ghost field injection',
    path: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'keys().hasOnly([...]) rejects unexpected fields like isAdmin',
  },
  {
    id: 6,
    name: 'Blanket users collection list',
    path: '/users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list: if false prevents scraping user collection',
  },
  {
    id: 7,
    name: 'Invalid enum theme value',
    path: '/users/userA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: "isValidUserPreferences requires theme in ['light', 'dark']",
  },
  {
    id: 8,
    name: 'Oversized bgGradient string',
    path: '/users/userA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidUserPreferences requires bgGradient.size() <= 200',
  },
  {
    id: 9,
    name: 'Client-forged createdAt timestamp',
    path: '/users/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdAt == request.time required on create',
  },
  {
    id: 10,
    name: 'Immutable ownerId mutation on update',
    path: '/users/userA',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'affectedKeys().hasOnly([theme, lang, unit, bgGradient, updatedAt]) blocks ownerId change',
  },
  {
    id: 11,
    name: 'Path variable ID poisoning',
    path: '/users/userA/snapshots/invalid$id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: "isValidId(snapshotId) enforces ^[a-zA-Z0-9_\\-]+$ and <= 128 chars",
  },
  {
    id: 12,
    name: 'Out-of-range AQI or missing parent doc',
    path: '/users/userA/snapshots/snap1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidAirSnapshot checks avgAqi in [0,999] and Master Gate exists(/users/userA)',
  },
];
