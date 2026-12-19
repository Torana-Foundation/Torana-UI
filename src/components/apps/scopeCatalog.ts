export interface OAuthScopeOption {
  scope: string;
  label: string;
}

export const STANDARD_OAUTH_SCOPES: OAuthScopeOption[] = [
  { scope: 'openid', label: 'OpenID Connect identity token' },
  { scope: 'profile', label: 'Basic user profile claims' },
  { scope: 'email', label: 'Verified user email address' },
  { scope: 'offline_access', label: 'Refresh token issuance' },
  { scope: 'organizations:read', label: 'Read tenant organizations' },
  { scope: 'organizations:write', label: 'Manage tenant organizations' },
  { scope: 'users:read', label: 'Read directory user profiles' },
  { scope: 'users:write', label: 'Create and update users' },
  { scope: 'roles:read', label: 'Read RBAC roles and permissions' },
  { scope: 'audit:read', label: 'Read authentication audit events' },
];

export function parseScopeList(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\s,]+/)
        .map((item) => item.trim())
        .filter(Boolean)
    )
  );
}
