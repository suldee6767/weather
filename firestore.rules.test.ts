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
    name: 'Blanket collection list on users, cache, and insights',
    path: '/insights',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list: if false prevents scraping collections',
  },
  {
    id: 7,
    name: 'Invalid enum level value on insights',
    path: '/insights/2026-12-06-07-8540-Fake',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidInsight requires level in fixed Mongolian level allowlist',
  },
  {
    id: 8,
    name: 'Oversized insight text string',
    path: '/insights/2026-12-06-07-8540-Муу',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidInsight requires text.size() <= 2000',
  },
  {
    id: 9,
    name: 'Client-forged createdAt timestamp',
    path: '/insights/2026-12-06-07-8540-Муу',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdAt == request.time required on create',
  },
  {
    id: 10,
    name: 'Immutable insight update or delete',
    path: '/insights/2026-12-06-07-8540-Муу',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'allow update, delete: if false protects cached insights',
  },
  {
    id: 11,
    name: 'Path variable ID poisoning on insights',
    path: '/insights/bad-id',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidInsightId enforces ^[0-9]{4}-[0-9]{2}-[0-9]{2}-[0-9]{2}-.+$ and <= 160 chars',
  },
  {
    id: 12,
    name: 'Arbitrary cache document write outside latest',
    path: '/cache/arbitrary',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: "cache/{docId} restricts access strictly to docId == 'latest'",
  },
  {
    id: 13,
    name: 'Non-admin self-promotion in admins collection',
    path: '/admins/userA',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'admins/{adminId} create requires isAdmin() and addedBy == request.auth.uid',
  },
  {
    id: 14,
    name: 'Unverified admin email spoofing',
    path: '/admins',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'isAdmin() email check requires request.auth.token.email_verified == true',
  },
];

