export const PRIMARY_ADMIN_UID = 'LhAXQ1Bj1BXYXajzH8dAx7NnhsY2';

export const BOOTSTRAP_ADMIN_UIDS: readonly string[] = [PRIMARY_ADMIN_UID];

export const BOOTSTRAP_ADMIN_EMAILS: readonly string[] = ['suldee.ta@gmail.com'];

export const ADMIN_UID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

export interface AdminRecord {
  uid: string;
  role: 'admin';
  label: string;
  addedBy: string;
  createdAt?: string;
  isBootstrap?: boolean;
}

export function isBootstrappedAdmin(
  user: { uid: string; email?: string | null; emailVerified?: boolean } | null
): boolean {
  if (!user) return false;
  if (BOOTSTRAP_ADMIN_UIDS.includes(user.uid)) {
    return true;
  }
  const email = user.email?.trim().toLowerCase();
  if (user.emailVerified && email && BOOTSTRAP_ADMIN_EMAILS.includes(email)) {
    return true;
  }
  return false;
}
