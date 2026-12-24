import type { CreateOrganizationPayload, Organization } from '@/src/identity/types/organization';
import type {
  AddOAuthAppScopesPayload,
  CreatePermissionPayload,
  CreateUserPayload,
  DashboardOverviewSummary,
  EffectivePermissionEntry,
  IamUser,
  IdentityProviderConfig,
  OAuthAppRegistration,
  Permission,
  PlaygroundTokenResult,
  ProtectedApiCallResult,
  ProviderConnectivityResult,
  RecentAuthEvent,
  RegisterOAuthAppPayload,
  Role,
  SaveProviderConfigPayload,
  SaveRolePayload,
  UpdateUserPayload,
} from '@/src/identity/types/iam';

const INITIAL_ORGANIZATIONS: Organization[] = [
  {
    id: 'org-01',
    orgID: 123,
    name: 'ACME Org.',
    slug: 'acme-org',
    domain: 'acme.com',
    description: 'Description of the Company ACME',
    tier: 'Enterprise',
    memberCount: 2,
    mfaEnforced: true,
    status: 'ACTIVE',
    createdAt: '2025-06-18',
    tokenType: {
      type: 'JWT',
      algorithm: 'RS256',
      expiry: 60000,
    },
    authentication: {
      type: 'LOCAL',
      enabled: true,
    },
    authorization: {
      mode: 'CENTRAL',
      responseType: 'METADATA',
      authZProviders: [{ type: 'RBAC' }],
    },
    roles: [
      {
        name: 'user',
        permissions: [
          { name: 'policy:create' },
          { name: 'policy:read' },
          { name: 'policy:edit' },
        ],
      },
      {
        name: 'admin',
        permissions: [
          { name: 'policy:delete' },
          { name: 'policy:edit' },
        ],
      },
    ],
    principals: [
      {
        subject: 'alice',
        username: 'alice',
        email: 'alice@acme.com',
        roles: [{ name: 'user' }],
      },
      {
        subject: 'bob',
        username: 'bob',
        email: 'bob@acme.com',
        roles: [{ name: 'admin' }],
      },
    ],
  },
  {
    id: 'org-02',
    orgID: 234,
    name: 'PCME Org.',
    slug: 'pcme-org',
    domain: 'pcme.com',
    description: 'Description of the Company PCME',
    tier: 'Enterprise',
    memberCount: 2,
    mfaEnforced: true,
    status: 'ACTIVE',
    createdAt: '2025-08-03',
    tokenType: {
      type: 'JWT',
      algorithm: 'RS256',
      expiry: 3600000,
    },
    authentication: {
      type: 'LOCAL',
      enabled: true,
    },
    authorization: {
      mode: 'CENTRAL',
      responseType: 'METADATA',
      authZProviders: [{ type: 'RBAC' }],
    },
    roles: [
      {
        name: 'user',
        permissions: [
          { name: 'claim:create' },
          { name: 'claim:read' },
          { name: 'claim:edit' },
        ],
      },
      {
        name: 'admin',
        permissions: [
          { name: 'claim:create' },
          { name: 'claim:delete' },
          { name: 'claim:edit' },
        ],
      },
    ],
    principals: [
      {
        subject: 'charlie',
        username: 'charlie',
        email: 'charlie@pcme.com',
        roles: [{ name: 'user' }],
      },
      {
        subject: 'diana',
        username: 'diana',
        email: 'diana@pcme.com',
        roles: [{ name: 'admin' }],
      },
    ],
  },
  {
    id: 'org-00',
    orgID: 100,
    name: 'Torana Platform',
    slug: 'torana-platform',
    domain: 'torana.io',
    description: 'Root platform tenant for Torana Identity operators and internal services.',
    tier: 'Enterprise',
    memberCount: 2,
    mfaEnforced: true,
    status: 'ACTIVE',
    createdAt: '2025-04-10',
    tokenType: {
      type: 'JWT',
      algorithm: 'RS256',
      expiry: 900000,
    },
    authentication: {
      type: 'LOCAL',
      enabled: true,
    },
    authorization: {
      mode: 'CENTRAL',
      responseType: 'METADATA',
      authZProviders: [{ type: 'RBAC' }],
    },
    roles: [
      {
        name: 'platform-admin',
        permissions: [
          { name: 'organizations:write' },
          { name: 'users:write' },
          { name: 'roles:write' },
        ],
      },
      {
        name: 'iam-operator',
        permissions: [
          { name: 'organizations:read' },
          { name: 'users:read' },
        ],
      },
    ],
    principals: [
      {
        subject: 'a.sharma',
        username: 'a.sharma',
        email: 'a.sharma@torana.io',
        roles: [{ name: 'platform-admin' }],
      },
      {
        subject: 'k.patel',
        username: 'k.patel',
        email: 'k.patel@torana.io',
        roles: [{ name: 'iam-operator' }],
      },
    ],
  },
  {
    id: 'org-03',
    orgID: 345,
    name: 'Northwind Logistics',
    slug: 'northwind-logistics',
    domain: 'northwind.co',
    description: 'Regional supply chain logistics tenant with standard RBAC controls.',
    tier: 'Growth',
    memberCount: 1,
    mfaEnforced: false,
    status: 'ACTIVE',
    createdAt: '2026-01-14',
    tokenType: {
      type: 'JWT',
      algorithm: 'RS256',
      expiry: 1800000,
    },
    authentication: {
      type: 'LOCAL',
      enabled: true,
    },
    authorization: {
      mode: 'CENTRAL',
      responseType: 'METADATA',
      authZProviders: [{ type: 'RBAC' }],
    },
    roles: [
      {
        name: 'dispatcher',
        permissions: [
          { name: 'shipment:read' },
          { name: 'shipment:edit' },
        ],
      },
    ],
    principals: [
      {
        subject: 'priya.nair',
        username: 'priya.nair',
        email: 'priya.nair@northwind.co',
        roles: [{ name: 'dispatcher' }],
      },
    ],
  },
];

const INITIAL_PERMISSIONS: Permission[] = [
  {
    id: 'perm-org-read',
    key: 'organizations:read',
    name: 'Read organizations',
    description: 'View tenant directories and organization settings.',
    category: 'Organizations',
  },
  {
    id: 'perm-org-write',
    key: 'organizations:write',
    name: 'Manage organizations',
    description: 'Create and update organization configurations.',
    category: 'Organizations',
  },
  {
    id: 'perm-users-read',
    key: 'users:read',
    name: 'Read users',
    description: 'View user accounts, status, and organization memberships.',
    category: 'Users',
  },
  {
    id: 'perm-users-write',
    key: 'users:write',
    name: 'Manage users',
    description: 'Create local users, activate/deactivate accounts, and assign organizations.',
    category: 'Users',
  },
  {
    id: 'perm-roles-read',
    key: 'roles:read',
    name: 'Read roles & permissions',
    description: 'View RBAC role definitions and permission mappings.',
    category: 'RBAC',
  },
  {
    id: 'perm-roles-write',
    key: 'roles:write',
    name: 'Manage roles & permissions',
    description: 'Create roles, define permissions, and assign roles to users.',
    category: 'RBAC',
  },
  {
    id: 'perm-idp-write',
    key: 'providers:write',
    name: 'Configure identity providers',
    description: 'Manage GitHub OAuth settings and test provider connectivity.',
    category: 'Providers',
  },
  {
    id: 'perm-audit-read',
    key: 'audit:read',
    name: 'Read audit activity',
    description: 'Inspect authentication and authorization telemetry.',
    category: 'Operations',
  },
  {
    id: 'perm-keys-read',
    key: 'keys:read',
    name: 'Read signing keys & JWKS',
    description: 'View public signing key inventory, JWKS documents, and rotation history.',
    category: 'Federation & Tokens',
  },
  {
    id: 'perm-keys-rotate',
    key: 'keys:rotate',
    name: 'Rotate signing keys',
    description: 'Initiate RSA signing key rotation and promote new active keys.',
    category: 'Federation & Tokens',
  },
];

const INITIAL_ROLES: Role[] = [
  {
    id: 'role-admin',
    name: 'Platform Admin',
    description: 'Full administrative access across organizations, users, RBAC, and identity providers.',
    permissionIds: INITIAL_PERMISSIONS.map((p) => p.id),
    isSystem: true,
    createdAt: '2025-04-10',
  },
  {
    id: 'role-iam-operator',
    name: 'IAM Operator',
    description: 'Manage human identities, organization assignments, and read RBAC policies.',
    permissionIds: [
      'perm-org-read',
      'perm-users-read',
      'perm-users-write',
      'perm-roles-read',
      'perm-audit-read',
      'perm-keys-read',
    ],
    isSystem: false,
    createdAt: '2025-05-12',
  },
  {
    id: 'role-auditor',
    name: 'Security Auditor',
    description: 'Read-only visibility into users, organizations, roles, and authentication logs.',
    permissionIds: [
      'perm-org-read',
      'perm-users-read',
      'perm-roles-read',
      'perm-audit-read',
      'perm-keys-read',
    ],
    isSystem: false,
    createdAt: '2025-06-01',
  },
];

const INITIAL_USERS: Array<IamUser & { mockPassword?: string }> = [
  {
    id: 'usr-01',
    name: 'Aarav Sharma',
    email: 'a.sharma@torana.io',
    type: 'LOCAL',
    status: 'ACTIVE',
    organizationIds: ['org-00'],
    roleIds: ['role-admin'],
    lastLoginAt: '2026-12-18 12:30 UTC',
    createdAt: '2025-04-12',
    mockPassword: 'Password123!',
  },
  {
    id: 'usr-02',
    name: 'Kavya Patel',
    email: 'k.patel@torana.io',
    type: 'FEDERATED',
    status: 'ACTIVE',
    organizationIds: ['org-00'],
    roleIds: ['role-iam-operator'],
    lastLoginAt: '2026-12-18 11:48 UTC',
    createdAt: '2025-05-20',
  },
  {
    id: 'usr-03',
    name: 'Elena Rostova',
    email: 'elena.rostova@acmefinancial.com',
    type: 'LOCAL',
    status: 'ACTIVE',
    organizationIds: ['org-01'],
    roleIds: ['role-auditor'],
    lastLoginAt: '2026-12-18 09:15 UTC',
    createdAt: '2025-07-08',
    mockPassword: 'Password123!',
  },
  {
    id: 'usr-04',
    name: 'Marcus Chen',
    email: 'm.chen@vanguardretail.io',
    type: 'LOCAL',
    status: 'INACTIVE',
    organizationIds: ['org-02'],
    roleIds: ['role-auditor'],
    lastLoginAt: '2026-11-29 17:04 UTC',
    createdAt: '2025-09-14',
    mockPassword: 'Password123!',
  },
  {
    id: 'usr-05',
    name: 'Priya Nair',
    email: 'priya.nair@northwind.co',
    type: 'LOCAL',
    status: 'ACTIVE',
    organizationIds: ['org-03'],
    roleIds: ['role-iam-operator'],
    lastLoginAt: '2026-12-17 18:22 UTC',
    createdAt: '2026-01-22',
    mockPassword: 'Password123!',
  },
];

const INITIAL_PROVIDERS: Array<IdentityProviderConfig & { storedSecretHash?: string }> = [
  {
    id: 'idp-gh-00',
    organizationId: 'org-00',
    organizationName: 'Torana Platform',
    providerType: 'GITHUB',
    displayName: 'GitHub Enterprise (Torana Managed)',
    managementMode: 'MANAGED',
    clientId: 'Iv1.torana.managed.98a4c2',
    hasClientSecret: true,
    storedSecretHash: '***redacted***',
    callbackUrl: 'https://auth.torana.io/oauth2/callback/github',
    scopes: ['read:user', 'user:email'],
    enabled: true,
    status: 'CONFIGURED',
    lastTestedAt: '2026-12-18 12:20 UTC',
    lastTestMessage: 'GitHub OAuth authorization endpoint reachable (38 ms).',
    updatedAt: '2026-12-18',
  },
  {
    id: 'idp-gh-01',
    organizationId: 'org-01',
    organizationName: 'ACME Org.',
    providerType: 'GITHUB',
    displayName: 'ACME GitHub OAuth App',
    managementMode: 'CUSTOMER_MANAGED',
    clientId: 'Ov23liAcmeFin94f11b',
    hasClientSecret: true,
    storedSecretHash: '***redacted***',
    callbackUrl: 'https://auth.torana.io/oauth2/callback/github?org=acme-org',
    scopes: ['read:user', 'user:email', 'read:org'],
    enabled: true,
    status: 'CONFIGURED',
    lastTestedAt: '2026-12-18 10:05 UTC',
    lastTestMessage: 'Customer-managed GitHub OAuth app verified (44 ms).',
    updatedAt: '2026-12-15',
  },
  {
    id: 'idp-gh-02',
    organizationId: 'org-02',
    organizationName: 'PCME Org.',
    providerType: 'GITHUB',
    displayName: 'PCME GitHub SSO',
    managementMode: 'CUSTOMER_MANAGED',
    clientId: 'Ov23liPcme001',
    hasClientSecret: false,
    callbackUrl: 'https://auth.torana.io/oauth2/callback/github?org=pcme-org',
    scopes: ['read:user', 'user:email'],
    enabled: false,
    status: 'NEEDS_SETUP',
    lastTestedAt: null,
    lastTestMessage: 'Client secret not configured.',
    updatedAt: '2026-12-10',
  },
];

const INITIAL_AUTH_EVENTS: RecentAuthEvent[] = [
  {
    id: 'auth-evt-105',
    timestamp: '2026-12-18 12:30:14 UTC',
    actorEmail: 'a.sharma@torana.io',
    organizationName: 'Torana Platform',
    provider: 'Local Credentials',
    flow: 'LOCAL_PASSWORD',
    outcome: 'SUCCESS',
    detail: 'JWT issued (Platform Admin)',
  },
  {
    id: 'auth-evt-104',
    timestamp: '2026-12-18 11:48:02 UTC',
    actorEmail: 'k.patel@torana.io',
    organizationName: 'Torana Platform',
    provider: 'GitHub OAuth',
    flow: 'GITHUB_OAUTH',
    outcome: 'SUCCESS',
    detail: 'OAuth callback exchanged for Torana JWT',
  },
  {
    id: 'auth-evt-103',
    timestamp: '2026-12-18 10:12:41 UTC',
    actorEmail: 'm.chen@pcme.com',
    organizationName: 'PCME Org.',
    provider: 'Local Credentials',
    flow: 'LOCAL_PASSWORD',
    outcome: 'DENIED',
    detail: 'User account is deactivated',
  },
  {
    id: 'auth-evt-102',
    timestamp: '2026-12-18 09:15:33 UTC',
    actorEmail: 'alice@acme.com',
    organizationName: 'ACME Org.',
    provider: 'Local Credentials',
    flow: 'LOCAL_PASSWORD',
    outcome: 'SUCCESS',
    detail: 'JWT issued (user)',
  },
];

const INITIAL_OAUTH_APPS: OAuthAppRegistration[] = [
  {
    id: 'app-01',
    name: 'Torana Developer Portal',
    description: 'First-party OAuth client for interactive API documentation and token testing.',
    clientId: 'torana_app_devportal_8a3f1c',
    scopes: ['openid', 'profile', 'email'],
    status: 'ACTIVE',
    createdAt: '2025-11-12',
    updatedAt: '2026-12-10',
  },
  {
    id: 'app-02',
    name: 'Acme Billing Integration',
    description: 'Service application synchronizing tenant directory metadata and user seat counts.',
    clientId: 'torana_app_billing_4d92e0',
    scopes: ['openid', 'organizations:read', 'users:read'],
    status: 'ACTIVE',
    createdAt: '2026-02-04',
    updatedAt: '2026-12-14',
  },
  {
    id: 'app-03',
    name: 'SOC Audit Collector',
    description: 'Read-only SIEM collector streaming RBAC role changes and authentication audit logs.',
    clientId: 'torana_app_socaudit_71b5a9',
    scopes: ['audit:read', 'roles:read'],
    status: 'ACTIVE',
    createdAt: '2026-06-19',
    updatedAt: '2026-12-18',
  },
];

let organizationsStore: Organization[] = [...INITIAL_ORGANIZATIONS];
let permissionsStore: Permission[] = [...INITIAL_PERMISSIONS];
let rolesStore: Role[] = [...INITIAL_ROLES];
let usersStore: Array<IamUser & { mockPassword?: string }> = [...INITIAL_USERS];
let providersStore: Array<IdentityProviderConfig & { storedSecretHash?: string }> = [
  ...INITIAL_PROVIDERS,
];
let authEventsStore: RecentAuthEvent[] = [...INITIAL_AUTH_EVENTS];
let oauthAppsStore: OAuthAppRegistration[] = [...INITIAL_OAUTH_APPS];

function nowUtcLabel(): string {
  return new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC';
}

function toSlug(value: string): string {
  return (
    value
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'organization'
  );
}

function stripUserSecret(u: IamUser & { mockPassword?: string }): IamUser {
  const { mockPassword: _ignored, ...safeUser } = u;
  return { ...safeUser };
}

function stripProviderSecret(
  p: IdentityProviderConfig & { storedSecretHash?: string }
): IdentityProviderConfig {
  const { storedSecretHash: _ignored, ...safeProvider } = p;
  return { ...safeProvider };
}

function base64UrlEncode(obj: Record<string, unknown>): string {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

export const iamMockStore = {
  // Organizations
  getOrganizations(): Organization[] {
    return organizationsStore.map((org) => {
      const directoryMembers = usersStore.filter((u) => u.organizationIds.includes(org.id)).length;
      return {
        ...org,
        memberCount: Math.max(org.principals.length, directoryMembers, org.memberCount),
        tokenType: { ...org.tokenType },
        authentication: { ...org.authentication },
        authorization: {
          ...org.authorization,
          authZProviders: org.authorization.authZProviders.map((p) => ({ ...p })),
        },
        roles: org.roles.map((role) => ({
          ...role,
          permissions: role.permissions.map((perm) => ({ ...perm })),
        })),
        principals: org.principals.map((principal) => ({
          ...principal,
          roles: principal.roles.map((roleRef) => ({ ...roleRef })),
        })),
      };
    });
  },

  createOrganization(payload: CreateOrganizationPayload): Organization {
    const trimmedName = payload.name.trim();
    if (!trimmedName) {
      throw new Error('Organization name is required.');
    }

    const slug = toSlug(trimmedName);
    const rawDomain = payload.domain?.trim().toLowerCase();
    const firstPrincipalEmailDomain = payload.principals[0]?.email?.split('@')[1]?.trim().toLowerCase();
    const derivedDomain = rawDomain || firstPrincipalEmailDomain || `${slug.replace(/-/g, '')}.com`;

    const existingNumericIds = organizationsStore
      .map((o) => Number(o.orgID))
      .filter((n) => Number.isFinite(n));
    const nextSuggestedId =
      existingNumericIds.length > 0 ? Math.max(...existingNumericIds) + 111 : 101;
    const resolvedOrgID =
      payload.orgID !== undefined && String(payload.orgID).trim() !== ''
        ? /^\d+$/.test(String(payload.orgID).trim())
          ? Number(String(payload.orgID).trim())
          : String(payload.orgID).trim()
        : nextSuggestedId;

    if (
      organizationsStore.some(
        (org) => String(org.orgID).toLowerCase() === String(resolvedOrgID).toLowerCase()
      )
    ) {
      throw new Error(`Organization ID "${resolvedOrgID}" already exists.`);
    }

    const sanitizedRoles = payload.roles
      .map((role) => ({
        name: role.name.trim(),
        permissions: Array.from(
          new Set(role.permissions.map((p) => p.name.trim()).filter(Boolean))
        ).map((permName) => ({ name: permName })),
      }))
      .filter((role) => role.name.length > 0);

    const sanitizedPrincipals = payload.principals
      .map((principal) => ({
        subject: principal.subject.trim() || principal.username.trim(),
        username: principal.username.trim() || principal.subject.trim(),
        email: principal.email.trim().toLowerCase(),
        roles: principal.roles
          .map((r) => ({ name: r.name.trim() }))
          .filter((r) => r.name.length > 0),
      }))
      .filter((p) => p.subject || p.username || p.email);

    const created: Organization = {
      id: `org-${Date.now().toString(36)}`,
      orgID: resolvedOrgID,
      name: trimmedName,
      slug,
      domain: derivedDomain,
      description: payload.description.trim(),
      tier: payload.tier ?? 'Enterprise',
      memberCount: sanitizedPrincipals.length,
      mfaEnforced: payload.mfaEnforced ?? true,
      status: 'ACTIVE',
      createdAt: new Date().toISOString().slice(0, 10),
      tokenType: {
        type: payload.tokenType.type,
        algorithm: payload.tokenType.algorithm,
        expiry: Number(payload.tokenType.expiry) || 60000,
      },
      authentication: {
        type: payload.authentication.type,
        enabled: payload.authentication.enabled,
      },
      authorization: {
        mode: payload.authorization.mode,
        responseType: payload.authorization.responseType,
        authZProviders:
          payload.authorization.authZProviders.length > 0
            ? payload.authorization.authZProviders.map((p) => ({ type: p.type }))
            : [{ type: 'RBAC' }],
      },
      roles: sanitizedRoles,
      principals: sanitizedPrincipals,
    };

    organizationsStore = [created, ...organizationsStore];
    return created;
  },

  // Dashboard
  getDashboardSummary(): DashboardOverviewSummary {
    const orgs = this.getOrganizations();
    const configured = providersStore.filter((p) => p.status === 'CONFIGURED').length;
    const enabled = providersStore.filter((p) => p.enabled).length;

    return {
      totalOrganizations: orgs.length,
      activeOrganizations: orgs.filter((o) => o.status === 'ACTIVE').length,
      totalUsers: usersStore.length,
      activeUsers: usersStore.filter((u) => u.status === 'ACTIVE').length,
      configuredProviders: configured,
      enabledProviders: enabled,
      recentAuthActivity: authEventsStore.slice(0, 12),
    };
  },

  // Users
  listUsers(): IamUser[] {
    return usersStore.map(stripUserSecret);
  },

  createUser(payload: CreateUserPayload): IamUser {
    const email = payload.email.trim().toLowerCase();
    if (usersStore.some((u) => u.email.toLowerCase() === email)) {
      throw new Error(`A user with email ${email} already exists.`);
    }
    if (payload.organizationIds.length !== 1) {
      throw new Error('A user must be assigned to exactly one organization.');
    }

    const newUser: IamUser & { mockPassword?: string } = {
      id: `usr-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      email,
      type: 'LOCAL',
      status: 'ACTIVE',
      organizationIds: [payload.organizationIds[0]],
      roleIds: payload.roleIds,
      lastLoginAt: null,
      createdAt: new Date().toISOString().slice(0, 10),
      mockPassword: payload.password,
    };

    usersStore = [newUser, ...usersStore];
    return stripUserSecret(newUser);
  },

  updateUser(payload: UpdateUserPayload): IamUser {
    const existing = usersStore.find((u) => u.id === payload.id);
    if (!existing) {
      throw new Error('User not found.');
    }
    if (payload.organizationIds.length !== 1) {
      throw new Error('A user must be assigned to exactly one organization.');
    }

    const updated: IamUser & { mockPassword?: string } = {
      ...existing,
      name: payload.name.trim(),
      organizationIds: [payload.organizationIds[0]],
      roleIds: payload.roleIds,
    };

    usersStore = usersStore.map((u) => (u.id === payload.id ? updated : u));
    return stripUserSecret(updated);
  },

  toggleUserStatus(userId: string): IamUser {
    const existing = usersStore.find((u) => u.id === userId);
    if (!existing) {
      throw new Error('User not found.');
    }

    const updated = {
      ...existing,
      status: existing.status === 'ACTIVE' ? ('INACTIVE' as const) : ('ACTIVE' as const),
    };
    usersStore = usersStore.map((u) => (u.id === userId ? updated : u));
    return stripUserSecret(updated);
  },

  // Roles & Permissions
  listPermissions(): Permission[] {
    return [...permissionsStore];
  },

  createPermission(payload: CreatePermissionPayload): Permission {
    const key = payload.key.trim().toLowerCase();
    if (permissionsStore.some((p) => p.key.toLowerCase() === key)) {
      throw new Error(`Permission key "${key}" already exists.`);
    }

    const created: Permission = {
      id: `perm-${Date.now().toString(36)}`,
      key,
      name: payload.name.trim(),
      description: payload.description.trim(),
      category: payload.category.trim() || 'Custom',
    };
    permissionsStore = [...permissionsStore, created];
    return created;
  },

  listRoles(): Role[] {
    return [...rolesStore];
  },

  saveRole(payload: SaveRolePayload): Role {
    if (payload.id) {
      const existing = rolesStore.find((r) => r.id === payload.id);
      if (!existing) {
        throw new Error('Role not found.');
      }
      const updated: Role = {
        ...existing,
        name: payload.name.trim(),
        description: payload.description.trim(),
        permissionIds: payload.permissionIds,
      };
      rolesStore = rolesStore.map((r) => (r.id === payload.id ? updated : r));
      return updated;
    }

    const created: Role = {
      id: `role-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      description: payload.description.trim(),
      permissionIds: payload.permissionIds,
      isSystem: false,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    rolesStore = [...rolesStore, created];
    return created;
  },

  assignUserRoles(userId: string, roleIds: string[]): IamUser {
    const existing = usersStore.find((u) => u.id === userId);
    if (!existing) {
      throw new Error('User not found.');
    }
    const updated = { ...existing, roleIds };
    usersStore = usersStore.map((u) => (u.id === userId ? updated : u));
    return stripUserSecret(updated);
  },

  getEffectivePermissions(userId: string): EffectivePermissionEntry[] {
    const user = usersStore.find((u) => u.id === userId);
    if (!user) return [];

    const assignedRoles = rolesStore.filter((r) => user.roleIds.includes(r.id));
    const permMap = new Map<string, EffectivePermissionEntry>();

    for (const role of assignedRoles) {
      for (const permId of role.permissionIds) {
        const perm = permissionsStore.find((p) => p.id === permId);
        if (!perm) continue;
        const entry = permMap.get(perm.id);
        if (entry) {
          entry.grantedByRoles.push(role);
        } else {
          permMap.set(perm.id, {
            permission: perm,
            grantedByRoles: [role],
          });
        }
      }
    }

    return Array.from(permMap.values());
  },

  // Identity Providers
  listProviders(): IdentityProviderConfig[] {
    return providersStore.map(stripProviderSecret);
  },

  saveProvider(payload: SaveProviderConfigPayload): IdentityProviderConfig {
    const org = organizationsStore.find((o) => o.id === payload.organizationId);
    if (!org) {
      throw new Error('Selected organization not found.');
    }

    const existing = payload.id
      ? providersStore.find((p) => p.id === payload.id)
      : providersStore.find(
          (p) =>
            p.organizationId === payload.organizationId && p.providerType === payload.providerType
        );

    const isManaged = payload.managementMode === 'MANAGED';
    const hasSecret = isManaged
      ? true
      : Boolean(payload.clientSecret?.trim()) || Boolean(existing?.hasClientSecret);

    const resolvedClientId = isManaged
      ? existing?.clientId || `Iv1.torana.managed.${org.slug.slice(0, 8)}`
      : payload.clientId.trim();

    let status: IdentityProviderConfig['status'] = 'CONFIGURED';
    if (!payload.enabled) {
      status = 'DISABLED';
    } else if (!resolvedClientId || !hasSecret || !payload.callbackUrl.trim()) {
      status = 'NEEDS_SETUP';
    }

    const nextRecord: IdentityProviderConfig & { storedSecretHash?: string } = {
      id: existing?.id ?? `idp-${Date.now().toString(36)}`,
      organizationId: org.id,
      organizationName: org.name,
      providerType: payload.providerType,
      displayName: payload.displayName.trim() || `${org.name} GitHub OAuth`,
      managementMode: payload.managementMode,
      clientId: resolvedClientId,
      hasClientSecret: hasSecret,
      storedSecretHash: hasSecret ? '***redacted***' : undefined,
      callbackUrl: payload.callbackUrl.trim(),
      scopes: payload.scopes.length > 0 ? payload.scopes : ['read:user', 'user:email'],
      enabled: payload.enabled,
      status,
      lastTestedAt: existing?.lastTestedAt ?? null,
      lastTestMessage: existing?.lastTestMessage ?? null,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    if (existing) {
      providersStore = providersStore.map((p) => (p.id === existing.id ? nextRecord : p));
    } else {
      providersStore = [nextRecord, ...providersStore];
    }

    return stripProviderSecret(nextRecord);
  },

  testProviderConnectivity(providerId: string): ProviderConnectivityResult {
    const provider = providersStore.find((p) => p.id === providerId);
    if (!provider) {
      throw new Error('Identity provider configuration not found.');
    }

    const checkedAt = nowUtcLabel();
    const latencyMs = provider.managementMode === 'MANAGED' ? 34 : 52;

    if (!provider.enabled) {
      const updated = {
        ...provider,
        status: 'DISABLED' as const,
        lastTestedAt: checkedAt,
        lastTestMessage: 'Provider is currently disabled.',
      };
      providersStore = providersStore.map((p) => (p.id === providerId ? updated : p));
      return {
        providerId,
        reachable: false,
        latencyMs: 0,
        status: 'DISABLED',
        message: updated.lastTestMessage,
        checkedAt,
      };
    }

    if (!provider.clientId || !provider.hasClientSecret || !provider.callbackUrl) {
      const updated = {
        ...provider,
        status: 'NEEDS_SETUP' as const,
        lastTestedAt: checkedAt,
        lastTestMessage: 'Missing required Client ID, Client Secret, or Callback URL.',
      };
      providersStore = providersStore.map((p) => (p.id === providerId ? updated : p));
      return {
        providerId,
        reachable: false,
        latencyMs,
        status: 'NEEDS_SETUP',
        message: updated.lastTestMessage,
        checkedAt,
      };
    }

    const updated = {
      ...provider,
      status: 'CONFIGURED' as const,
      lastTestedAt: checkedAt,
      lastTestMessage: `GitHub OAuth discovery & callback endpoint verified (${latencyMs} ms).`,
    };
    providersStore = providersStore.map((p) => (p.id === providerId ? updated : p));

    return {
      providerId,
      reachable: true,
      latencyMs,
      status: 'CONFIGURED',
      message: updated.lastTestMessage,
      checkedAt,
    };
  },

  // Authentication Playground
  authenticateLocal(params: {
    organizationId: string;
    email: string;
    password: string;
  }): PlaygroundTokenResult {
    const org = organizationsStore.find((o) => o.id === params.organizationId);
    if (!org) {
      throw new Error('Selected organization does not exist.');
    }

    const email = params.email.trim().toLowerCase();
    const user = usersStore.find((u) => u.email.toLowerCase() === email);

    const recordEvent = (outcome: RecentAuthEvent['outcome'], detail: string) => {
      authEventsStore = [
        {
          id: `auth-evt-${Date.now().toString(36)}`,
          timestamp: nowUtcLabel(),
          actorEmail: email || 'unknown',
          organizationName: org.name,
          provider: 'Local Credentials',
          flow: 'LOCAL_PASSWORD',
          outcome,
          detail,
        },
        ...authEventsStore,
      ];
    };

    if (!user || user.type !== 'LOCAL') {
      recordEvent('FAILURE', 'Invalid email or local user not found');
      throw new Error('401 Unauthorized: Invalid local credentials.');
    }

    if (user.status !== 'ACTIVE') {
      recordEvent('DENIED', 'User account is deactivated');
      throw new Error('403 Forbidden: Account is deactivated. Activate the user in User Management.');
    }

    if (!user.organizationIds.includes(org.id)) {
      recordEvent('DENIED', `User is not assigned to ${org.name}`);
      throw new Error(`403 Forbidden: User is not a member of ${org.name}.`);
    }

    if (user.mockPassword && params.password !== user.mockPassword) {
      recordEvent('FAILURE', 'Incorrect password');
      throw new Error('401 Unauthorized: Invalid email or password.');
    }

    user.lastLoginAt = nowUtcLabel();
    const tokenResult = this.issueJwtForUser(user, org, 'Local Credentials');
    recordEvent('SUCCESS', 'Torana JWT issued via local login');
    return tokenResult;
  },

  completeGithubOAuthCallback(params: {
    organizationId: string;
    code: string;
    githubEmail?: string;
  }): PlaygroundTokenResult {
    const org = organizationsStore.find((o) => o.id === params.organizationId);
    if (!org) {
      throw new Error('Selected organization does not exist.');
    }

    const provider = providersStore.find(
      (p) => p.organizationId === org.id && p.providerType === 'GITHUB'
    );

    const actorEmail = (params.githubEmail?.trim() || `k.patel@torana.io`).toLowerCase();

    const recordEvent = (outcome: RecentAuthEvent['outcome'], detail: string) => {
      authEventsStore = [
        {
          id: `auth-evt-${Date.now().toString(36)}`,
          timestamp: nowUtcLabel(),
          actorEmail,
          organizationName: org.name,
          provider: 'GitHub OAuth',
          flow: 'GITHUB_OAUTH',
          outcome,
          detail,
        },
        ...authEventsStore,
      ];
    };

    if (!provider || !provider.enabled || provider.status !== 'CONFIGURED') {
      recordEvent('FAILURE', 'GitHub OAuth provider not configured or disabled');
      throw new Error(
        `400 Bad Request: GitHub OAuth is not active for ${org.name}. Configure and enable it under Identity Providers.`
      );
    }

    if (!params.code.trim()) {
      recordEvent('FAILURE', 'Missing OAuth authorization code in callback');
      throw new Error('400 Bad Request: Missing OAuth authorization code.');
    }

    const matchedUser =
      usersStore.find((u) => u.email.toLowerCase() === actorEmail) ??
      usersStore.find((u) => u.status === 'ACTIVE' && u.organizationIds.includes(org.id)) ??
      usersStore[0];

    if (matchedUser.status !== 'ACTIVE') {
      recordEvent('DENIED', 'Federated user account is deactivated');
      throw new Error('403 Forbidden: Matched user account is deactivated.');
    }

    matchedUser.lastLoginAt = nowUtcLabel();
    const tokenResult = this.issueJwtForUser(matchedUser, org, provider.displayName);
    recordEvent('SUCCESS', 'OAuth callback verified and Torana JWT issued');
    return tokenResult;
  },

  issueJwtForUser(
    user: IamUser,
    org: Organization,
    providerUsed: string
  ): PlaygroundTokenResult {
    const nowSec = Math.floor(Date.now() / 1000);
    const assignedRoles = rolesStore.filter((r) => user.roleIds.includes(r.id));
    const effectivePerms = this.getEffectivePermissions(user.id).map((e) => e.permission.key);

    const header = {
      alg: 'RS256',
      typ: 'JWT',
      kid: 'torana-key-2026-12',
    };

    const claims = {
      iss: 'https://auth.torana.io',
      sub: user.id,
      aud: 'torana-api',
      email: user.email,
      name: user.name,
      org_id: org.id,
      org_slug: org.slug,
      org_name: org.name,
      roles: assignedRoles.map((r) => r.name),
      permissions: effectivePerms,
      auth_provider: providerUsed,
      iat: nowSec,
      exp: nowSec + 3600,
    };

    const signatureMock = 'tRn8Kx9mQ2vL7pZ4wB1cN6yH3jD5fS0aE_demo_sig';
    const accessToken = `${base64UrlEncode(header)}.${base64UrlEncode(claims)}.${signatureMock}`;

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: 3600,
      issuedAt: nowUtcLabel(),
      header,
      claims,
      providerUsed,
      organizationName: org.name,
    };
  },

  callProtectedApi(params: {
    token: string | null;
    endpoint: string;
    requiredPermission: string;
  }): ProtectedApiCallResult {
    const latencyMs = 24;

    if (!params.token) {
      return {
        endpoint: params.endpoint,
        method: 'GET',
        statusCode: 401,
        ok: false,
        latencyMs,
        responseBody: {
          title: 'Unauthorized',
          status: 401,
          detail: 'Missing Bearer token. Authenticate above to receive a Torana JWT first.',
        },
      };
    }

    try {
      const parts = params.token.split('.');
      if (parts.length !== 3) {
        throw new Error('Malformed JWT');
      }
      const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const decodedJson = decodeURIComponent(
        atob(padded)
          .split('')
          .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
          .join('')
      );
      const claims = JSON.parse(decodedJson) as {
        sub?: string;
        email?: string;
        org_name?: string;
        roles?: string[];
        permissions?: string[];
      };

      const permissions = claims.permissions ?? [];
      if (params.requiredPermission && !permissions.includes(params.requiredPermission)) {
        authEventsStore = [
          {
            id: `auth-evt-${Date.now().toString(36)}`,
            timestamp: nowUtcLabel(),
            actorEmail: claims.email ?? 'unknown',
            organizationName: claims.org_name ?? 'Unknown',
            provider: 'Torana JWT',
            flow: 'TOKEN_API',
            outcome: 'DENIED',
            detail: `Missing required permission "${params.requiredPermission}" for ${params.endpoint}`,
          },
          ...authEventsStore,
        ];

        return {
          endpoint: params.endpoint,
          method: 'GET',
          statusCode: 403,
          ok: false,
          latencyMs,
          responseBody: {
            title: 'Forbidden',
            status: 403,
            detail: `Insufficient permissions. Required scope: "${params.requiredPermission}".`,
            grantedPermissions: permissions,
          },
        };
      }

      authEventsStore = [
        {
          id: `auth-evt-${Date.now().toString(36)}`,
          timestamp: nowUtcLabel(),
          actorEmail: claims.email ?? 'unknown',
          organizationName: claims.org_name ?? 'Unknown',
          provider: 'Torana JWT',
          flow: 'TOKEN_API',
          outcome: 'SUCCESS',
          detail: `Authorized call to ${params.endpoint}`,
        },
        ...authEventsStore,
      ];

      return {
        endpoint: params.endpoint,
        method: 'GET',
        statusCode: 200,
        ok: true,
        latencyMs,
        responseBody: {
          status: 'AUTHORIZED',
          principal: claims.email,
          subject: claims.sub,
          organization: claims.org_name,
          roles: claims.roles ?? [],
          verifiedPermission: params.requiredPermission,
          timestamp: nowUtcLabel(),
        },
      };
    } catch {
      return {
        endpoint: params.endpoint,
        method: 'GET',
        statusCode: 401,
        ok: false,
        latencyMs,
        responseBody: {
          title: 'Invalid Token',
          status: 401,
          detail: 'The supplied JWT could not be decoded or validated.',
        },
      };
    }
  },

  // OAuth App Registrations
  listOAuthApps(): OAuthAppRegistration[] {
    return oauthAppsStore.map((app) => ({
      ...app,
      scopes: [...app.scopes],
    }));
  },

  registerOAuthApp(payload: RegisterOAuthAppPayload): OAuthAppRegistration {
    const trimmedName = payload.name.trim();
    const trimmedDescription = payload.description.trim();
    const normalizedScopes = Array.from(
      new Set(payload.scopes.map((s) => s.trim()).filter(Boolean))
    );

    if (!trimmedName) {
      throw new Error('Application name is required.');
    }

    if (oauthAppsStore.some((app) => app.name.toLowerCase() === trimmedName.toLowerCase())) {
      throw new Error(`An OAuth app named "${trimmedName}" is already registered.`);
    }

    if (!trimmedDescription) {
      throw new Error('Application description is required.');
    }

    if (normalizedScopes.length === 0) {
      throw new Error('Select or enter at least one OAuth scope.');
    }

    const today = new Date().toISOString().slice(0, 10);
    const slugSegment = toSlug(trimmedName).replace(/-/g, '').slice(0, 10) || 'client';
    const randomSuffix = Math.random().toString(16).slice(2, 8);

    const created: OAuthAppRegistration = {
      id: `app-${Date.now().toString(36)}`,
      name: trimmedName,
      description: trimmedDescription,
      clientId: `torana_app_${slugSegment}_${randomSuffix}`,
      scopes: normalizedScopes,
      status: 'ACTIVE',
      createdAt: today,
      updatedAt: today,
    };

    oauthAppsStore = [created, ...oauthAppsStore];
    return {
      ...created,
      scopes: [...created.scopes],
    };
  },

  addOAuthAppScopes(payload: AddOAuthAppScopesPayload): OAuthAppRegistration {
    const existing = oauthAppsStore.find((app) => app.id === payload.appId);
    if (!existing) {
      throw new Error('OAuth application not found.');
    }

    const incoming = payload.scopes.map((s) => s.trim()).filter(Boolean);
    if (incoming.length === 0) {
      throw new Error('Enter or select at least one scope to add.');
    }

    const mergedScopes = Array.from(new Set([...existing.scopes, ...incoming]));
    if (mergedScopes.length === existing.scopes.length) {
      throw new Error('All specified scopes are already assigned to this application.');
    }

    const updated: OAuthAppRegistration = {
      ...existing,
      scopes: mergedScopes,
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    oauthAppsStore = oauthAppsStore.map((app) => (app.id === existing.id ? updated : app));
    return {
      ...updated,
      scopes: [...updated.scopes],
    };
  },
};
