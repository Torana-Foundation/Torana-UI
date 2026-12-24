import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  Copy,
  ExternalLink,
  FlaskConical,
  KeyRound,
  Loader2,
  Send,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { useOrganizations } from '@/src/identity/hooks/useOrganizations';
import { usePlaygroundActions } from '@/src/identity/hooks/usePlayground';
import { useProviders } from '@/src/identity/hooks/useProviders';
import { cn } from '@/src/shared/lib/utils';
import type { PlaygroundTokenResult, ProtectedApiCallResult } from '@/src/identity/types/iam';

type SelectedAuthProvider = 'LOCAL' | 'GITHUB';

const PROTECTED_API_PRESETS = [
  {
    label: 'GET /api/v1/organizations (requires organizations:read)',
    endpoint: '/api/v1/organizations',
    requiredPermission: 'organizations:read',
  },
  {
    label: 'GET /api/v1/users (requires users:read)',
    endpoint: '/api/v1/users',
    requiredPermission: 'users:read',
  },
  {
    label: 'POST /api/v1/roles (requires roles:write)',
    endpoint: '/api/v1/roles',
    requiredPermission: 'roles:write',
  },
  {
    label: 'PUT /api/v1/identity-providers (requires providers:write)',
    endpoint: '/api/v1/identity-providers',
    requiredPermission: 'providers:write',
  },
];

export function PlaygroundPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: organizations = [] } = useOrganizations();
  const { data: providers = [] } = useProviders();
  const {
    localLoginMutation,
    initiateGithubMutation,
    githubCallbackMutation,
    protectedApiMutation,
  } = usePlaygroundActions();

  const [organizationId, setOrganizationId] = useState('');
  const [authProvider, setAuthProvider] = useState<SelectedAuthProvider>('LOCAL');

  // Local login form state
  const [localEmail, setLocalEmail] = useState('a.sharma@torana.io');
  const [localPassword, setLocalPassword] = useState('Password123!');

  // GitHub OAuth flow state
  const [oauthAuthorizationUrl, setOauthAuthorizationUrl] = useState<string | null>(null);
  const [oauthCode, setOauthCode] = useState('');
  const [oauthState, setOauthState] = useState('');
  const [githubEmail, setGithubEmail] = useState('k.patel@torana.io');

  // Token & Claims state
  const [tokenResult, setTokenResult] = useState<PlaygroundTokenResult | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [copiedToken, setCopiedToken] = useState(false);

  // Protected API caller state
  const [selectedPresetIdx, setSelectedPresetIdx] = useState(0);
  const [tokenMode, setTokenMode] = useState<'ACTIVE' | 'MISSING' | 'TAMPERED'>('ACTIVE');
  const [apiResult, setApiResult] = useState<ProtectedApiCallResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  useEffect(() => {
    if (!organizationId && organizations.length > 0) {
      setOrganizationId(organizations[0].id);
    }
  }, [organizations, organizationId]);

  const orgGithubProvider = useMemo(
    () =>
      providers.find((p) => p.organizationId === organizationId && p.providerType === 'GITHUB') ??
      null,
    [providers, organizationId]
  );

  // Handle incoming OAuth redirect callback (?code=...&state=...)
  useEffect(() => {
    const codeParam = searchParams.get('code');
    const stateParam = searchParams.get('state');
    const orgParam = searchParams.get('orgId');

    if (codeParam && stateParam) {
      setAuthProvider('GITHUB');
      setOauthCode(codeParam);
      setOauthState(stateParam);
      const targetOrgId = orgParam || organizationId || organizations[0]?.id;
      if (targetOrgId) {
        setOrganizationId(targetOrgId);
        void githubCallbackMutation
          .mutateAsync({
            organizationId: targetOrgId,
            code: codeParam,
            state: stateParam,
            githubEmail,
          })
          .then((res) => {
            setTokenResult(res);
            setAuthError(null);
            setSearchParams({}, { replace: true });
          })
          .catch((err) => {
            setAuthError(err instanceof Error ? err.message : 'GitHub OAuth callback failed.');
          });
      }
    }
  }, [searchParams, organizations]);

  const handleLocalLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setApiResult(null);
    setApiError(null);

    try {
      const res = await localLoginMutation.mutateAsync({
        organizationId,
        email: localEmail,
        password: localPassword,
      });
      setTokenResult(res);
    } catch (err) {
      setTokenResult(null);
      setAuthError(err instanceof Error ? err.message : 'Local authentication failed.');
    }
  };

  const handleInitiateGithub = async () => {
    setAuthError(null);
    try {
      const redirectUri = `${window.location.origin}/playground`;
      const res = await initiateGithubMutation.mutateAsync({
        organizationId,
        redirectUri,
      });
      setOauthAuthorizationUrl(res.authorizationUrl);
      setOauthState(res.state);
      setOauthCode(`gho_code_${Math.random().toString(36).slice(2, 10)}`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to initiate GitHub OAuth.');
    }
  };

  const handleOAuthCallback = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setApiResult(null);
    setApiError(null);

    try {
      const res = await githubCallbackMutation.mutateAsync({
        organizationId,
        code: oauthCode,
        state: oauthState,
        githubEmail,
      });
      setTokenResult(res);
    } catch (err) {
      setTokenResult(null);
      setAuthError(err instanceof Error ? err.message : 'OAuth callback exchange failed.');
    }
  };

  const handleCallProtectedApi = async () => {
    setApiError(null);
    const preset = PROTECTED_API_PRESETS[selectedPresetIdx];

    let suppliedToken: string | null = null;
    if (tokenMode === 'ACTIVE') {
      suppliedToken = tokenResult?.accessToken ?? null;
    } else if (tokenMode === 'TAMPERED') {
      suppliedToken = 'eyJhbGciOiJSUzI1NiJ9.malformed_payload.invalid_sig';
    }

    try {
      const res = await protectedApiMutation.mutateAsync({
        token: suppliedToken,
        endpoint: preset.endpoint,
        requiredPermission: preset.requiredPermission,
      });
      setApiResult(res);
    } catch (err) {
      setApiResult(null);
      setApiError(err instanceof Error ? err.message : 'Protected API call failed.');
    }
  };

  const handleCopyToken = () => {
    if (!tokenResult?.accessToken) return;
    void navigator.clipboard.writeText(tokenResult.accessToken);
    setCopiedToken(true);
    window.setTimeout(() => setCopiedToken(false), 1800);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Authentication Playground"
        description="Test local credentials or GitHub OAuth per organization, inspect issued Torana JWT claims, and invoke protected APIs."
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left Column: Organization + Provider + Auth Execution */}
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle className="flex items-center gap-2">
              <FlaskConical className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <span>1. Authentication Flow</span>
            </CardTitle>
            <CardDescription>
              Select an organization and authentication provider to obtain a Torana JWT.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 p-5">
            {/* Organization Selector */}
            <div className="space-y-1.5">
              <label htmlFor="pg-org" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Organization
              </label>
              <select
                id="pg-org"
                value={organizationId}
                onChange={(e) => {
                  setOrganizationId(e.target.value);
                  setAuthError(null);
                }}
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
              >
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name} ({org.domain})
                  </option>
                ))}
              </select>
            </div>

            {/* Provider Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Authentication provider
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setAuthProvider('LOCAL');
                    setAuthError(null);
                  }}
                  className={cn(
                    'rounded-md border px-3 py-2.5 text-left transition-colors',
                    authProvider === 'LOCAL'
                      ? 'border-[#0057FF] bg-blue-50/70 dark:border-zinc-400 dark:bg-[#202027]'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-[#30303B] dark:bg-[#141418] dark:hover:border-[#424250]'
                  )}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    Local Credentials
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    Email &amp; password
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthProvider('GITHUB');
                    setAuthError(null);
                  }}
                  className={cn(
                    'rounded-md border px-3 py-2.5 text-left transition-colors',
                    authProvider === 'GITHUB'
                      ? 'border-[#0057FF] bg-blue-50/70 dark:border-zinc-400 dark:bg-[#202027]'
                      : 'border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-[#30303B] dark:bg-[#141418] dark:hover:border-[#424250]'
                  )}
                >
                  <div className="text-xs font-semibold text-slate-900 dark:text-white">
                    GitHub OAuth
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                    {orgGithubProvider
                      ? `${orgGithubProvider.managementMode === 'MANAGED' ? 'Managed' : 'Customer'}`
                      : 'Not configured'}
                  </div>
                </button>
              </div>
            </div>

            {/* Provider Form */}
            {authProvider === 'LOCAL' ? (
              <form
                onSubmit={(e) => void handleLocalLogin(e)}
                className="space-y-3.5 border-t border-slate-200 pt-4 dark:border-[#282832]"
              >
                <div className="space-y-1.5">
                  <label htmlFor="pg-email" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    User email
                  </label>
                  <Input
                    id="pg-email"
                    type="email"
                    value={localEmail}
                    onChange={(e) => setLocalEmail(e.target.value)}
                    placeholder="a.sharma@torana.io"
                    className="h-10 font-mono text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="pg-password" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Password
                  </label>
                  <Input
                    id="pg-password"
                    type="password"
                    value={localPassword}
                    onChange={(e) => setLocalPassword(e.target.value)}
                    className="h-10"
                  />
                </div>

                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Demo users: <span className="font-mono text-slate-700 dark:text-slate-300">a.sharma@torana.io</span>,{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-300">elena.rostova@acmefinancial.com</span>,{' '}
                  or inactive <span className="font-mono text-slate-700 dark:text-slate-300">m.chen@vanguardretail.io</span> (password:{' '}
                  <span className="font-mono text-slate-700 dark:text-slate-300">Password123!</span>).
                </p>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={localLoginMutation.isPending || !organizationId}
                >
                  {localLoginMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <span>Test local login</span>
                  )}
                </Button>
              </form>
            ) : (
              <div className="space-y-4 border-t border-slate-200 pt-4 dark:border-[#282832]">
                <div className="rounded-md border border-slate-200 bg-slate-50 p-3 text-xs dark:border-[#30303B] dark:bg-[#141418]">
                  {orgGithubProvider ? (
                    <div className="space-y-1">
                      <p className="font-medium text-slate-900 dark:text-white">
                        {orgGithubProvider.displayName}
                      </p>
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Status: {orgGithubProvider.status} &middot; Mode: {orgGithubProvider.managementMode}
                      </p>
                    </div>
                  ) : (
                    <p className="text-amber-700 dark:text-amber-300">
                      GitHub OAuth is not configured for the selected organization. Attempting callback will return a configuration error.
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => void handleInitiateGithub()}
                  disabled={initiateGithubMutation.isPending || !organizationId}
                >
                  {initiateGithubMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Generating authorize request...</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                      <span>Initiate GitHub OAuth login</span>
                    </>
                  )}
                </Button>

                {oauthAuthorizationUrl && (
                  <div className="space-y-1.5 rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#30303B] dark:bg-[#141418]">
                    <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      Generated Authorization URL
                    </p>
                    <p className="break-all font-mono text-[11px] text-[#0057FF] dark:text-zinc-200">
                      {oauthAuthorizationUrl}
                    </p>
                  </div>
                )}

                <form
                  onSubmit={(e) => void handleOAuthCallback(e)}
                  className="space-y-3 rounded-md border border-slate-200 bg-slate-50 p-3.5 dark:border-[#282832] dark:bg-[#141418]"
                >
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    OAuth Callback Handler
                  </p>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label htmlFor="pg-oauth-code" className="block text-[11px] text-slate-600 dark:text-slate-300">
                        Authorization code
                      </label>
                      <Input
                        id="pg-oauth-code"
                        type="text"
                        value={oauthCode}
                        onChange={(e) => setOauthCode(e.target.value)}
                        placeholder="gho_code_..."
                        className="h-9 font-mono text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label htmlFor="pg-oauth-state" className="block text-[11px] text-slate-600 dark:text-slate-300">
                        State
                      </label>
                      <Input
                        id="pg-oauth-state"
                        type="text"
                        value={oauthState}
                        onChange={(e) => setOauthState(e.target.value)}
                        placeholder="st_..."
                        className="h-9 font-mono text-xs"
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label htmlFor="pg-gh-email" className="block text-[11px] text-slate-600 dark:text-slate-300">
                      GitHub user email (identity simulation)
                    </label>
                    <Input
                      id="pg-gh-email"
                      type="email"
                      value={githubEmail}
                      onChange={(e) => setGithubEmail(e.target.value)}
                      className="h-9 font-mono text-xs"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="sm"
                    className="w-full"
                    disabled={githubCallbackMutation.isPending}
                  >
                    {githubCallbackMutation.isPending ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                        <span>Exchanging code...</span>
                      </>
                    ) : (
                      <span>Handle OAuth callback</span>
                    )}
                  </Button>
                </form>
              </div>
            )}

            {/* Authentication Error Box */}
            {authError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-rose-900 dark:text-rose-100">Authentication error</p>
                  <p className="mt-0.5">{authError}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Column: Torana JWT + Token Claims + Protected API Caller */}
        <div className="space-y-5 lg:col-span-7">
          {/* Torana JWT & Claims */}
          <Card>
            <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-[#282832]">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <KeyRound className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                  <span>2. Torana JWT &amp; Decoded Claims</span>
                </CardTitle>
                <CardDescription>
                  Inspect the issued Bearer token, JOSE header, and identity/RBAC claims.
                </CardDescription>
              </div>
              {tokenResult && (
                <Button type="button" variant="outline" size="sm" onClick={handleCopyToken}>
                  {copiedToken ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy JWT</span>
                    </>
                  )}
                </Button>
              )}
            </CardHeader>

            <CardContent className="p-5">
              {!tokenResult ? (
                <div className="rounded-md border border-slate-200 bg-slate-50 px-4 py-8 text-center text-xs text-slate-500 dark:border-[#282832] dark:bg-[#141418] dark:text-slate-400">
                  Authenticate with Local Credentials or GitHub OAuth on the left to receive a Torana JWT.
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">
                      Issued via{' '}
                      <strong className="text-slate-900 dark:text-white">{tokenResult.providerUsed}</strong>{' '}
                      for{' '}
                      <strong className="text-slate-900 dark:text-white">{tokenResult.organizationName}</strong>
                    </span>
                    <span className="font-mono text-[11px] text-emerald-600 tabular-nums dark:text-emerald-400">
                      {tokenResult.tokenType} &middot; expires in {tokenResult.expiresIn}s
                    </span>
                  </div>

                  <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#30303B] dark:bg-[#141418]">
                    <p className="mb-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      Access Token (JWT)
                    </p>
                    <p className="break-all font-mono text-[11px] leading-relaxed text-[#0057FF] dark:text-zinc-200">
                      {tokenResult.accessToken}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#30303B] dark:bg-[#141418]">
                      <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                        JOSE Header
                      </p>
                      <pre className="overflow-x-auto font-mono text-[11px] text-slate-800 dark:text-slate-200">
                        {JSON.stringify(tokenResult.header, null, 2)}
                      </pre>
                    </div>
                    <div className="rounded-md border border-slate-200 bg-slate-50 p-3 dark:border-[#30303B] dark:bg-[#141418]">
                      <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                        Token Claims
                      </p>
                      <pre className="max-h-56 overflow-auto font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                        {JSON.stringify(tokenResult.claims, null, 2)}
                      </pre>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Protected API Tester */}
          <Card>
            <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
              <CardTitle className="flex items-center gap-2">
                <Send className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                <span>3. Call Protected API</span>
              </CardTitle>
              <CardDescription>
                Send a request using the Torana JWT or simulate missing/invalid credentials to verify authorization errors.
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-4 p-5">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                <div className="space-y-1.5 sm:col-span-8">
                  <label htmlFor="pg-endpoint" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Protected endpoint
                  </label>
                  <select
                    id="pg-endpoint"
                    value={selectedPresetIdx}
                    onChange={(e) => setSelectedPresetIdx(Number(e.target.value))}
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 font-mono text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                  >
                    {PROTECTED_API_PRESETS.map((preset, idx) => (
                      <option key={preset.endpoint} value={idx}>
                        {preset.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5 sm:col-span-4">
                  <label htmlFor="pg-token-mode" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    Token mode
                  </label>
                  <select
                    id="pg-token-mode"
                    value={tokenMode}
                    onChange={(e) =>
                      setTokenMode(e.target.value as 'ACTIVE' | 'MISSING' | 'TAMPERED')
                    }
                    className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
                  >
                    <option value="ACTIVE">Use active Torana JWT</option>
                    <option value="MISSING">No Authorization header (401)</option>
                    <option value="TAMPERED">Tampered / invalid JWT (401)</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => void handleCallProtectedApi()}
                  disabled={protectedApiMutation.isPending}
                >
                  {protectedApiMutation.isPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Calling API...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Call protected API</span>
                    </>
                  )}
                </Button>
              </div>

              {apiError && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-md border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800/70 dark:bg-rose-950/60 dark:text-rose-200"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                  <div>
                    <p className="font-semibold">Request error</p>
                    <p className="mt-0.5">{apiError}</p>
                  </div>
                </div>
              )}

              {apiResult && (
                <div
                  className={cn(
                    'space-y-2.5 rounded-md border p-3.5',
                    apiResult.ok
                      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-800/70 dark:bg-emerald-950/30'
                      : 'border-rose-200 bg-rose-50/80 dark:border-rose-800/70 dark:bg-rose-950/40'
                  )}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      {apiResult.ok ? (
                        <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                      ) : (
                        <ShieldAlert className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                      )}
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        HTTP {apiResult.statusCode} &middot; {apiResult.method} {apiResult.endpoint}
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-slate-600 tabular-nums dark:text-slate-300">
                      {apiResult.latencyMs} ms
                    </span>
                  </div>
                  <pre className="overflow-x-auto rounded border border-slate-200 bg-white p-3 font-mono text-[11px] text-slate-800 dark:border-transparent dark:bg-[#141418] dark:text-slate-200">
                    {JSON.stringify(apiResult.responseBody, null, 2)}
                  </pre>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
