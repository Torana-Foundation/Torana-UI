import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Plus,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { useCreateOrganization } from '@/src/identity/hooks/useOrganizations';
import { formatExpiryDuration, formatOrganizationToYaml } from '@/src/identity/lib/organizationYaml';
import { cn } from '@/src/shared/lib/utils';
import type {
  AuthenticationType,
  AuthorizationMode,
  AuthorizationResponseType,
  AuthZProviderType,
  Organization,
  TokenAlgorithm,
  TokenTypeKind,
} from '@/src/identity/types/organization';

interface UnifiedOrganizationFormProps {
  suggestedOrgID: number;
  onCancel: () => void;
  onCreated: (organization: Organization) => void;
}

interface RoleDraft {
  uid: string;
  name: string;
  permissions: string[];
  pendingPermissionInput: string;
}

interface PrincipalDraft {
  uid: string;
  subject: string;
  username: string;
  email: string;
  roleNames: string[];
}

const TOKEN_TYPES: TokenTypeKind[] = ['JWT', 'OPAQUE'];
const TOKEN_ALGORITHMS: TokenAlgorithm[] = ['RS256', 'ES256', 'HS256'];
const EXPIRY_PRESETS = [
  { label: '1 min (60,000 ms)', value: 60000 },
  { label: '15 min (900,000 ms)', value: 900000 },
  { label: '1 hour (3,600,000 ms)', value: 3600000 },
];
const AUTH_TYPES: AuthenticationType[] = ['LOCAL', 'GITHUB', 'OIDC', 'SAML'];
const AUTHZ_MODES: AuthorizationMode[] = ['CENTRAL', 'EMBEDDED', 'DELEGATED'];
const AUTHZ_RESPONSE_TYPES: AuthorizationResponseType[] = ['METADATA', 'DECISION', 'TOKEN'];
const AUTHZ_PROVIDERS: AuthZProviderType[] = ['RBAC', 'ABAC', 'OPA'];

function makeUid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}

function createDefaultRoles(): RoleDraft[] {
  return [
    {
      uid: makeUid('role'),
      name: 'user',
      permissions: ['policy:create', 'policy:read', 'policy:edit'],
      pendingPermissionInput: '',
    },
    {
      uid: makeUid('role'),
      name: 'admin',
      permissions: ['policy:delete', 'policy:edit'],
      pendingPermissionInput: '',
    },
  ];
}

export function UnifiedOrganizationForm({
  suggestedOrgID,
  onCancel,
  onCreated,
}: UnifiedOrganizationFormProps) {
  const createMutation = useCreateOrganization();

  // Organization metadata
  const [orgID, setOrgID] = useState(String(suggestedOrgID));
  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [description, setDescription] = useState('');

  // TokenConfiguration
  const [tokenType, setTokenType] = useState<TokenTypeKind>('JWT');
  const [algorithm, setAlgorithm] = useState<TokenAlgorithm>('RS256');
  const [expiry, setExpiry] = useState('60000');

  // AuthenticationConfig
  const [authType, setAuthType] = useState<AuthenticationType>('LOCAL');
  const [authEnabled, setAuthEnabled] = useState(true);

  // AuthorizationConfig
  const [authzMode, setAuthzMode] = useState<AuthorizationMode>('CENTRAL');
  const [responseType, setResponseType] = useState<AuthorizationResponseType>('METADATA');
  const [authZProviders, setAuthZProviders] = useState<AuthZProviderType[]>(['RBAC']);

  // Available Roles & Permissions
  const [roles, setRoles] = useState<RoleDraft[]>(createDefaultRoles);

  // Principals
  const [principals, setPrincipals] = useState<PrincipalDraft[]>([]);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [copiedYaml, setCopiedYaml] = useState(false);

  const availableRoleNames = useMemo(
    () => roles.map((r) => r.name.trim()).filter(Boolean),
    [roles]
  );

  const numericExpiry = Number(expiry);

  const previewYaml = useMemo(
    () =>
      formatOrganizationToYaml({
        orgID: orgID.trim() || suggestedOrgID,
        name: name.trim() || 'New Organization',
        description: description.trim() || 'Organization description',
        tokenType: {
          type: tokenType,
          algorithm,
          expiry: Number.isFinite(numericExpiry) && numericExpiry > 0 ? numericExpiry : 60000,
        },
        authentication: {
          type: authType,
          enabled: authEnabled,
        },
        authorization: {
          mode: authzMode,
          responseType,
          authZProviders: authZProviders.map((type) => ({ type })),
        },
        roles: roles
          .filter((r) => r.name.trim().length > 0)
          .map((r) => ({
            name: r.name.trim(),
            permissions: r.permissions.map((perm) => ({ name: perm })),
          })),
        principals: principals
          .filter((p) => p.subject.trim() || p.username.trim() || p.email.trim())
          .map((p) => ({
            subject: p.subject.trim() || p.username.trim(),
            username: p.username.trim() || p.subject.trim(),
            email: p.email.trim(),
            roles: p.roleNames.map((roleName) => ({ name: roleName })),
          })),
      }),
    [
      orgID,
      suggestedOrgID,
      name,
      description,
      tokenType,
      algorithm,
      numericExpiry,
      authType,
      authEnabled,
      authzMode,
      responseType,
      authZProviders,
      roles,
      principals,
    ]
  );

  const toggleAuthZProvider = (provider: AuthZProviderType) => {
    setValidationError(null);
    setAuthZProviders((prev) =>
      prev.includes(provider) ? prev.filter((item) => item !== provider) : [...prev, provider]
    );
  };

  // Role & permission handlers
  const handleAddRole = () => {
    setValidationError(null);
    setRoles((prev) => [
      ...prev,
      {
        uid: makeUid('role'),
        name: '',
        permissions: [],
        pendingPermissionInput: '',
      },
    ]);
  };

  const handleRemoveRole = (uid: string) => {
    setValidationError(null);
    const removedRole = roles.find((r) => r.uid === uid);
    setRoles((prev) => prev.filter((r) => r.uid !== uid));
    if (removedRole?.name.trim()) {
      const removedName = removedRole.name.trim();
      setPrincipals((prev) =>
        prev.map((p) => ({
          ...p,
          roleNames: p.roleNames.filter((rn) => rn !== removedName),
        }))
      );
    }
  };

  const handleUpdateRoleName = (uid: string, nextName: string) => {
    setValidationError(null);
    const previousName = roles.find((r) => r.uid === uid)?.name.trim();
    setRoles((prev) => prev.map((r) => (r.uid === uid ? { ...r, name: nextName } : r)));
    if (previousName && nextName.trim() && previousName !== nextName.trim()) {
      setPrincipals((prev) =>
        prev.map((p) => ({
          ...p,
          roleNames: p.roleNames.map((rn) => (rn === previousName ? nextName.trim() : rn)),
        }))
      );
    }
  };

  const handleUpdatePendingPermission = (uid: string, value: string) => {
    setRoles((prev) =>
      prev.map((r) => (r.uid === uid ? { ...r, pendingPermissionInput: value } : r))
    );
  };

  const handleCommitPermissions = (uid: string) => {
    setValidationError(null);
    setRoles((prev) =>
      prev.map((role) => {
        if (role.uid !== uid) return role;
        const parsed = role.pendingPermissionInput
          .split(/[\s,]+/)
          .map((item) => item.trim())
          .filter(Boolean);
        if (parsed.length === 0) return role;
        return {
          ...role,
          permissions: Array.from(new Set([...role.permissions, ...parsed])),
          pendingPermissionInput: '',
        };
      })
    );
  };

  const handleRemovePermission = (uid: string, permName: string) => {
    setRoles((prev) =>
      prev.map((r) =>
        r.uid === uid
          ? { ...r, permissions: r.permissions.filter((p) => p !== permName) }
          : r
      )
    );
  };

  // Principal handlers
  const handleAddPrincipal = () => {
    setValidationError(null);
    setPrincipals((prev) => [
      ...prev,
      {
        uid: makeUid('principal'),
        subject: '',
        username: '',
        email: '',
        roleNames: availableRoleNames[0] ? [availableRoleNames[0]] : [],
      },
    ]);
  };

  const handleRemovePrincipal = (uid: string) => {
    setPrincipals((prev) => prev.filter((p) => p.uid !== uid));
  };

  const handleUpdatePrincipalField = (
    uid: string,
    field: 'subject' | 'username' | 'email',
    value: string
  ) => {
    setValidationError(null);
    setPrincipals((prev) =>
      prev.map((p) => {
        if (p.uid !== uid) return p;
        if (field === 'username' && (!p.subject || p.subject === p.username)) {
          return { ...p, username: value, subject: value };
        }
        return { ...p, [field]: value };
      })
    );
  };

  const handleTogglePrincipalRole = (uid: string, roleName: string) => {
    setPrincipals((prev) =>
      prev.map((p) => {
        if (p.uid !== uid) return p;
        const exists = p.roleNames.includes(roleName);
        return {
          ...p,
          roleNames: exists
            ? p.roleNames.filter((rn) => rn !== roleName)
            : [...p.roleNames, roleName],
        };
      })
    );
  };

  const handleCopyYaml = () => {
    void navigator.clipboard.writeText(previewYaml);
    setCopiedYaml(true);
    window.setTimeout(() => setCopiedYaml(false), 1800);
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    const trimmedName = name.trim();
    const trimmedDescription = description.trim();

    if (!trimmedName) {
      setValidationError('Enter an organization name.');
      return;
    }

    if (!trimmedDescription) {
      setValidationError('Enter an organization description.');
      return;
    }

    if (!Number.isFinite(numericExpiry) || numericExpiry <= 0) {
      setValidationError('Enter a valid positive token expiry in milliseconds.');
      return;
    }

    if (authZProviders.length === 0) {
      setValidationError('Select at least one authorization provider (e.g. RBAC).');
      return;
    }

    // Flush any staged permission text left in role inputs before validating
    const normalizedRoles = roles
      .map((role) => {
        const extra = role.pendingPermissionInput
          .split(/[\s,]+/)
          .map((item) => item.trim())
          .filter(Boolean);
        return {
          name: role.name.trim(),
          permissions: Array.from(new Set([...role.permissions, ...extra])).map((perm) => ({
            name: perm,
          })),
        };
      })
      .filter((r) => r.name.length > 0 || r.permissions.length > 0);

    if (normalizedRoles.length === 0) {
      setValidationError('Define at least one role and its permissions for this organization.');
      return;
    }

    if (normalizedRoles.some((r) => !r.name)) {
      setValidationError('Every defined role must have a role name.');
      return;
    }

    const roleNameSet = new Set(normalizedRoles.map((r) => r.name));
    if (roleNameSet.size !== normalizedRoles.length) {
      setValidationError('Role names within an organization must be unique.');
      return;
    }

    for (const principal of principals) {
      const hasAnyField =
        principal.subject.trim() || principal.username.trim() || principal.email.trim();
      if (!hasAnyField) continue;
      if (!principal.username.trim() && !principal.subject.trim()) {
        setValidationError('Each principal requires a username or subject.');
        return;
      }
      if (!principal.email.trim() || !principal.email.includes('@')) {
        setValidationError('Each principal requires a valid email address.');
        return;
      }
    }

    const sanitizedPrincipals = principals
      .filter((p) => p.subject.trim() || p.username.trim() || p.email.trim())
      .map((p) => ({
        subject: p.subject.trim() || p.username.trim(),
        username: p.username.trim() || p.subject.trim(),
        email: p.email.trim().toLowerCase(),
        roles: p.roleNames
          .filter((rn) => roleNameSet.has(rn))
          .map((rn) => ({ name: rn })),
      }));

    try {
      const created = await createMutation.mutateAsync({
        orgID: orgID.trim() || suggestedOrgID,
        name: trimmedName,
        domain: domain.trim().toLowerCase() || undefined,
        description: trimmedDescription,
        tokenType: {
          type: tokenType,
          algorithm,
          expiry: numericExpiry,
        },
        authentication: {
          type: authType,
          enabled: authEnabled,
        },
        authorization: {
          mode: authzMode,
          responseType,
          authZProviders: authZProviders.map((type) => ({ type })),
        },
        roles: normalizedRoles,
        principals: sanitizedPrincipals,
      });
      onCreated(created);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to create organization.');
    }
  };

  return (
    <form onSubmit={(e) => void handleSubmit(e)} noValidate>
      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
        {/* Main Unified Configuration Form */}
        <Card className="lg:col-span-8">
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle>Create Organization (Unified Configuration)</CardTitle>
            <CardDescription>
              Define tenant identity, token configuration, authentication, authorization, RBAC roles, and principals in one unified form.
            </CardDescription>
          </CardHeader>

          <CardContent className="divide-y divide-slate-200 p-0 dark:divide-[#282832]">
            {validationError && (
              <div className="p-5">
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-md border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{validationError}</span>
                </div>
              </div>
            )}

            {/* Section 1: General Organization Info */}
            <section className="space-y-4 p-5 sm:p-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  1. Organization Identity
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Core identifiers and descriptive metadata for the tenant.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <div className="space-y-1.5 sm:col-span-3">
                  <label
                    htmlFor="unified-org-id"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Org ID
                  </label>
                  <Input
                    id="unified-org-id"
                    type="text"
                    value={orgID}
                    onChange={(e) => setOrgID(e.target.value)}
                    disabled={createMutation.isPending}
                    className="h-10 font-mono text-xs tabular-nums"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-5">
                  <label
                    htmlFor="unified-org-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Organization Name
                  </label>
                  <Input
                    id="unified-org-name"
                    type="text"
                    placeholder="e.g. ACME Org."
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    disabled={createMutation.isPending}
                    className="h-10"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-4">
                  <label
                    htmlFor="unified-org-domain"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Primary Domain <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <Input
                    id="unified-org-domain"
                    type="text"
                    placeholder="e.g. acme.com"
                    value={domain}
                    onChange={(e) => setDomain(e.target.value)}
                    disabled={createMutation.isPending}
                    className="h-10 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="unified-org-description"
                  className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                >
                  Description
                </label>
                <textarea
                  id="unified-org-description"
                  rows={2}
                  placeholder="Description of the company and tenant workload..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={createMutation.isPending}
                  className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0057FF] focus-visible:border-[#0057FF] disabled:opacity-50 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:placeholder:text-slate-400 dark:focus-visible:ring-zinc-400/30 dark:focus-visible:border-zinc-400"
                />
              </div>
            </section>

            {/* Section 2: Token Configuration */}
            <section className="space-y-4 p-5 sm:p-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  2. Token Configuration
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Configure token format, signing algorithm, and lifetime for issued tokens.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label
                    htmlFor="unified-token-type"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Token Type
                  </label>
                  <select
                    id="unified-token-type"
                    value={tokenType}
                    onChange={(e) => setTokenType(e.target.value as TokenTypeKind)}
                    disabled={createMutation.isPending}
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                  >
                    {TOKEN_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="unified-token-alg"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Algorithm
                  </label>
                  <select
                    id="unified-token-alg"
                    value={algorithm}
                    onChange={(e) => setAlgorithm(e.target.value as TokenAlgorithm)}
                    disabled={createMutation.isPending}
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                  >
                    {TOKEN_ALGORITHMS.map((algOption) => (
                      <option key={algOption} value={algOption}>
                        {algOption}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="unified-token-expiry"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Expiry (ms)
                  </label>
                  <Input
                    id="unified-token-expiry"
                    type="number"
                    min={1000}
                    step={1000}
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    disabled={createMutation.isPending}
                    className="h-10 font-mono text-xs tabular-nums"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-slate-500 dark:text-slate-400">Presets:</span>
                  {EXPIRY_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setExpiry(String(preset.value))}
                      className={cn(
                        'rounded border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap',
                        Number(expiry) === preset.value
                          ? 'border-[#0057FF] bg-blue-50 text-[#0057FF] dark:border-zinc-400 dark:bg-[#202027] dark:text-zinc-200'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:text-slate-300'
                      )}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <span className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                  TTL: {formatExpiryDuration(numericExpiry)}
                </span>
              </div>
            </section>

            {/* Section 3 & 4: AuthenticationConfig + AuthorizationConfig */}
            <section className="grid grid-cols-1 gap-6 p-5 sm:p-6 md:grid-cols-2">
              {/* AuthenticationConfig */}
              <div className="space-y-4">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <KeyRound className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                    <span>3. Authentication Config</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Primary identity verification mechanism.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="unified-auth-type"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                  >
                    Authentication Type
                  </label>
                  <select
                    id="unified-auth-type"
                    value={authType}
                    onChange={(e) => setAuthType(e.target.value as AuthenticationType)}
                    disabled={createMutation.isPending}
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                  >
                    {AUTH_TYPES.map((typeOption) => (
                      <option key={typeOption} value={typeOption}>
                        {typeOption}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex cursor-pointer items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3 py-2.5 dark:border-[#282832] dark:bg-[#141418]">
                  <div>
                    <span className="block text-xs font-medium text-slate-900 dark:text-white">
                      Authentication enabled
                    </span>
                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                      Allow principal sign-ins using {authType}
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={authEnabled}
                    onChange={(e) => setAuthEnabled(e.target.checked)}
                    disabled={createMutation.isPending}
                    className="h-4 w-4 rounded accent-[#0057FF] dark:accent-zinc-200"
                  />
                </label>
              </div>

              {/* AuthorizationConfig */}
              <div className="space-y-4">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <ShieldCheck className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                    <span>4. Authorization Config</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Policy evaluation mode, response format, and providers.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="unified-authz-mode"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      Mode
                    </label>
                    <select
                      id="unified-authz-mode"
                      value={authzMode}
                      onChange={(e) => setAuthzMode(e.target.value as AuthorizationMode)}
                      disabled={createMutation.isPending}
                      className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                    >
                      {AUTHZ_MODES.map((modeOption) => (
                        <option key={modeOption} value={modeOption}>
                          {modeOption}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="unified-authz-response"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-200"
                    >
                      Response Type
                    </label>
                    <select
                      id="unified-authz-response"
                      value={responseType}
                      onChange={(e) =>
                        setResponseType(e.target.value as AuthorizationResponseType)
                      }
                      disabled={createMutation.isPending}
                      className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                    >
                      {AUTHZ_RESPONSE_TYPES.map((rtOption) => (
                        <option key={rtOption} value={rtOption}>
                          {rtOption}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    AuthZ Providers
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {AUTHZ_PROVIDERS.map((providerType) => {
                      const checked = authZProviders.includes(providerType);
                      return (
                        <label
                          key={providerType}
                          className={cn(
                            'flex cursor-pointer items-center justify-center gap-1.5 rounded-md border py-2 text-xs font-mono font-medium transition-colors',
                            checked
                              ? 'border-[#0057FF] bg-blue-50/70 text-[#0057FF] dark:border-zinc-400 dark:bg-[#202027] dark:text-zinc-200'
                              : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:text-slate-300'
                          )}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            disabled={createMutation.isPending}
                            onChange={() => toggleAuthZProvider(providerType)}
                            className="h-3.5 w-3.5 rounded accent-[#0057FF] dark:accent-zinc-200"
                          />
                          <span>{providerType}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>

            {/* Section 5: Available Roles & Permissions */}
            <section className="space-y-4 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    5. Available Roles &amp; Permissions
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Configure tenant roles and map fine-grained permission keys (e.g. policy:create, claim:read).
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRole}
                  disabled={createMutation.isPending}
                  className="shrink-0 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add role</span>
                </Button>
              </div>

              <div className="space-y-3">
                {roles.map((role, index) => (
                  <div
                    key={role.uid}
                    className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-[#282832] dark:bg-[#141418]"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex flex-1 items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-slate-400 tabular-nums">
                          #{index + 1}
                        </span>
                        <Input
                          type="text"
                          aria-label={`Role ${index + 1} name`}
                          placeholder="Role name (e.g. user, admin)"
                          value={role.name}
                          onChange={(e) => handleUpdateRoleName(role.uid, e.target.value)}
                          disabled={createMutation.isPending}
                          className="h-9 max-w-xs font-mono text-xs"
                        />
                      </div>
                      {roles.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemoveRole(role.uid)}
                          disabled={createMutation.isPending}
                          className="h-8 px-2 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                          title="Remove role"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {role.permissions.length === 0 ? (
                          <span className="text-[11px] text-slate-400">
                            No permissions mapped yet.
                          </span>
                        ) : (
                          role.permissions.map((perm) => (
                            <button
                              key={perm}
                              type="button"
                              onClick={() => handleRemovePermission(role.uid, perm)}
                              title={`Remove ${perm}`}
                              className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 transition-colors hover:border-rose-300 hover:text-rose-700 dark:border-[#30303B] dark:bg-[#18181D] dark:text-zinc-200 dark:hover:border-rose-700 dark:hover:text-rose-300"
                            >
                              <span>{perm}</span>
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          ))
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Input
                          type="text"
                          aria-label={`Add permission to role ${role.name || index + 1}`}
                          placeholder="Add permission(s), e.g. policy:create, policy:read"
                          value={role.pendingPermissionInput}
                          onChange={(e) =>
                            handleUpdatePendingPermission(role.uid, e.target.value)
                          }
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleCommitPermissions(role.uid);
                            }
                          }}
                          disabled={createMutation.isPending}
                          className="h-8 font-mono text-xs"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            createMutation.isPending || !role.pendingPermissionInput.trim()
                          }
                          onClick={() => handleCommitPermissions(role.uid)}
                          className="h-8 shrink-0 px-2.5 text-xs whitespace-nowrap"
                        >
                          <Plus className="h-3 w-3" aria-hidden="true" />
                          <span>Add permission</span>
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Section 6: Principals */}
            <section className="space-y-4 p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                <div>
                  <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Users className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                    <span>6. Principals</span>
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Optionally pre-provision initial principals and assign roles defined above.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddPrincipal}
                  disabled={createMutation.isPending}
                  className="shrink-0 whitespace-nowrap"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add principal</span>
                </Button>
              </div>

              {principals.length === 0 ? (
                <div className="rounded-md border border-dashed border-slate-200 bg-slate-50/50 px-4 py-5 text-center text-xs text-slate-500 dark:border-[#282832] dark:bg-[#141418] dark:text-slate-400">
                  No initial principals added. Click &ldquo;Add principal&rdquo; to provision subjects like alice or bob.
                </div>
              ) : (
                <div className="space-y-3">
                  {principals.map((principal, idx) => (
                    <div
                      key={principal.uid}
                      className="space-y-3 rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-[#282832] dark:bg-[#141418]"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                          Principal #{idx + 1}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => handleRemovePrincipal(principal.uid)}
                          disabled={createMutation.isPending}
                          className="h-7 px-2 text-xs text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400"
                          title="Remove principal"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="space-y-1">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            Username
                          </label>
                          <Input
                            type="text"
                            placeholder="alice"
                            value={principal.username}
                            onChange={(e) =>
                              handleUpdatePrincipalField(principal.uid, 'username', e.target.value)
                            }
                            disabled={createMutation.isPending}
                            className="h-9 font-mono text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            Subject
                          </label>
                          <Input
                            type="text"
                            placeholder="alice"
                            value={principal.subject}
                            onChange={(e) =>
                              handleUpdatePrincipalField(principal.uid, 'subject', e.target.value)
                            }
                            disabled={createMutation.isPending}
                            className="h-9 font-mono text-xs"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                            Email
                          </label>
                          <Input
                            type="email"
                            placeholder="alice@acme.com"
                            value={principal.email}
                            onChange={(e) =>
                              handleUpdatePrincipalField(principal.uid, 'email', e.target.value)
                            }
                            disabled={createMutation.isPending}
                            className="h-9 font-mono text-xs"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <span className="block text-[11px] font-medium text-slate-600 dark:text-slate-300">
                          Assigned Roles
                        </span>
                        {availableRoleNames.length === 0 ? (
                          <span className="text-[11px] text-slate-400">
                            Define roles in Section 5 to assign them here.
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {availableRoleNames.map((roleName) => {
                              const assigned = principal.roleNames.includes(roleName);
                              return (
                                <label
                                  key={roleName}
                                  className={cn(
                                    'flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-xs transition-colors',
                                    assigned
                                      ? 'border-[#0057FF] bg-blue-50/70 text-[#0057FF] dark:border-zinc-400 dark:bg-[#202027] dark:text-zinc-200'
                                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-300'
                                  )}
                                >
                                  <input
                                    type="checkbox"
                                    checked={assigned}
                                    onChange={() =>
                                      handleTogglePrincipalRole(principal.uid, roleName)
                                    }
                                    className="h-3.5 w-3.5 rounded accent-[#0057FF] dark:accent-zinc-200"
                                  />
                                  <span>{roleName}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Footer Submit Actions */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 p-5 sm:px-6">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onCancel}
                disabled={createMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={createMutation.isPending}>
                {createMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Creating organization...</span>
                  </>
                ) : (
                  <>
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Create organization</span>
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sticky Live YAML Configuration Preview */}
        <Card className="lg:sticky lg:top-20 lg:col-span-4">
          <CardHeader className="flex flex-row items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-[#282832]">
            <div>
              <CardTitle>YAML Manifest Preview</CardTitle>
              <CardDescription>
                Live payload structure synced from the unified form.
              </CardDescription>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyYaml}
              className="h-8 shrink-0 px-2.5 text-xs whitespace-nowrap"
            >
              {copiedYaml ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent className="space-y-4 p-4">
            <dl className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-[#282832] dark:bg-[#141418]">
                <dt className="text-[11px] text-slate-500 dark:text-slate-400">Token</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">
                  {tokenType} &middot; {algorithm}
                </dd>
              </div>
              <div className="rounded border border-slate-200 bg-slate-50 px-2.5 py-2 dark:border-[#282832] dark:bg-[#141418]">
                <dt className="text-[11px] text-slate-500 dark:text-slate-400">AuthN / AuthZ</dt>
                <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">
                  {authType} / {authzMode}
                </dd>
              </div>
            </dl>

            <pre className="max-h-[540px] overflow-auto rounded-md border border-slate-200 bg-slate-950 p-3.5 font-mono text-[11px] leading-relaxed text-slate-100 dark:border-[#282832] dark:bg-[#141418]">
              {previewYaml}
            </pre>
          </CardContent>
        </Card>
      </div>
    </form>
  );
}
