/**
 * Centralized Backend API Configuration & Route Registry
 * ------------------------------------------------------
 * Backend developers only need to update `.env.local` (for base URL, mock toggle,
 * credentials mode, and timeout) and `API_ENDPOINTS` below if controller paths differ.
 */

function parseBooleanEnv(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined) return fallback;
  return value.trim().toLowerCase() !== 'false';
}

function parseNumberEnv(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseCredentialsEnv(value: string | undefined): RequestCredentials {
  if (value === 'same-origin' || value === 'omit' || value === 'include') {
    return value;
  }
  return 'include';
}

const rawBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').trim();
const normalizedBaseUrl = rawBaseUrl.replace(/\/+$/, '') || 'http://localhost:8080';

const rawOAuthBaseUrl = import.meta.env.VITE_OAUTH_BASE_URL?.trim();
const derivedOAuthBaseUrl =
  (rawOAuthBaseUrl ? rawOAuthBaseUrl.replace(/\/+$/, '') : '') || normalizedBaseUrl;

export const API_CONFIG = {
  /** Base URL for REST calls (supports absolute URLs or relative paths like "/api"). */
  baseUrl: normalizedBaseUrl,
  /** Base origin used for OAuth2 redirects. */
  oauthBaseUrl: derivedOAuthBaseUrl,
  /** Default organization ID sent in ToranaRequestMetaData when none is entered. */
  defaultOrgId: (import.meta.env.VITE_DEFAULT_ORG_ID ?? 'torana-default').trim() || 'torana-default',
  /** Organization ID sent when initiating GitHub OAuth login (matches backend OrgConfig.yaml). */
  githubOrgId: (import.meta.env.VITE_GITHUB_ORG_ID ?? 'github').trim() || 'github',
  /** Set VITE_USE_MOCKS=false in .env.local to send requests to the real backend. */
  useMocks: parseBooleanEnv(import.meta.env.VITE_USE_MOCKS, true),
  /** Set VITE_AUTH_SESSION_ENDPOINT_ENABLED=false until your backend implements GET /auth/v1/session. */
  sessionEndpointEnabled: parseBooleanEnv(import.meta.env.VITE_AUTH_SESSION_ENDPOINT_ENABLED, true),
  /** Fetch credentials policy: "include" for HttpOnly BFF cookies, "same-origin", or "omit". */
  credentials: parseCredentialsEnv(import.meta.env.VITE_API_CREDENTIALS),
  /** Default HTTP request timeout in milliseconds. */
  timeoutMs: parseNumberEnv(import.meta.env.VITE_API_TIMEOUT_MS, 15_000),
  /** Environment badge shown in the console sidebar. */
  environment: import.meta.env.VITE_CONSOLE_ENV ?? 'Production',
} as const;

/**
 * Single source of truth for all backend REST endpoints (relative to API_CONFIG.baseUrl).
 * Adjust paths here to match your Spring Boot @RequestMapping controllers.
 */
export const API_ENDPOINTS = {
  auth: {
    session: '/auth/v1/session',
    login: '/auth/v1/login',
    loginLocal: '/auth/v1/login/local',
    callback: '/auth/v1/callback',
    validate: '/auth/v1/validate',
    refresh: '/auth/v1/refresh',
    authorise: '/auth/v1/authorise',
    jwks: '/.well-known/jwks.json',
    // Fallback endpoints not yet exposed in the OpenAPI spec:
    register: '/auth/v1/login/local',
    logout: '/auth/v1/logout',
  },
  dashboard: {
    overview: '/api/v1/dashboard/overview',
  },
  organizations: {
    list: '/api/v1/organizations',
    create: 'api/v1/organizations',
  },
  users: {
    list: '/api/v1/users',
    create: '/api/v1/users',
    byId: (userId: string) => `/api/v1/users/${encodeURIComponent(userId)}`,
    toggleStatus: (userId: string) => `/api/v1/users/${encodeURIComponent(userId)}/toggle-status`,
    roles: (userId: string) => `/api/v1/users/${encodeURIComponent(userId)}/roles`,
    effectivePermissions: (userId: string) =>
      `/api/v1/users/${encodeURIComponent(userId)}/effective-permissions`,
  },
  agents: {
    list: '/api/v1/agents',
    create: '/api/v1/agents',
    byId: (agentId: string) => `/api/v1/agents/${encodeURIComponent(agentId)}`,
    toggleStatus: (agentId: string) => `/api/v1/agents/${encodeURIComponent(agentId)}/toggle-status`,
  },
  roles: {
    list: '/api/v1/roles',
    create: '/api/v1/roles',
    byId: (roleId: string) => `/api/v1/roles/${encodeURIComponent(roleId)}`,
  },
  permissions: {
    list: '/api/v1/permissions',
    create: '/api/v1/permissions',
  },
  providers: {
    list: '/api/v1/identity-providers',
    create: '/api/v1/identity-providers',
    byId: (providerId: string) => `/api/v1/identity-providers/${encodeURIComponent(providerId)}`,
    testConnectivity: (providerId: string) =>
      `/api/v1/identity-providers/${encodeURIComponent(providerId)}/test-connectivity`,
  },
  playground: {
    localLogin: '/api/v1/playground/local-login',
    githubAuthorize: '/api/v1/playground/oauth/github/authorize',
    githubCallback: '/api/v1/playground/oauth/github/callback',
    protectedCall: '/api/v1/playground/protected-call',
  },
  oauthApps: {
    list: '/api/v1/oauth-apps',
    create: '/api/v1/oauth-apps',
    addScopes: (appId: string) => `/v1/oauth-apps/${encodeURIComponent(appId)}/scopes`,
  },
  jwks: {
    overview: '/v1/signing-keys/overview',
    keys: '/v1/signing-keys',
    rotate: '/v1/signing-keys/rotate',
    history: '/v1/signing-keys/rotation-history',
    document: '/.well-known/jwks.json',
    oidcDiscovery: '/.well-known/openid-configuration',
  },
  connect: {
    dashboard: '/api/v1/connect/dashboard',
    applications: '/api/v1/connect/applications',
    applicationById: (appId: string) => `/api/v1/connect/applications/${encodeURIComponent(appId)}`,
    routes: '/v1/connect/routes',
    components: '/v1/connect/components',
    repositories: '/api/v1/connect/repositories',
    environments: '/v1/connect/environments',
    deployments: '/v1/connect/deployments',
    pipelines: '/v1/connect/pipelines',
    pipelineConfig: '/v1/connect/pipelines/config',
    runtimeConfig: '/v1/connect/runtime-config',
    platformSettings: '/v1/connect/settings',
  },
  forge: {
    projects: '/v1/forge/projects',
    projectById: (projectId: string) => `/v1/forge/projects/${encodeURIComponent(projectId)}`,
  },
} as const;

export type AuthHeaderProvider = () => Record<string, string> | Promise<Record<string, string>>;

let authHeaderProvider: AuthHeaderProvider | null = null;

/**
 * Optional hook for backend developers using Bearer tokens or custom tenant headers
 * instead of HttpOnly session cookies.
 */
export function registerAuthHeaderProvider(provider: AuthHeaderProvider | null): void {
  authHeaderProvider = provider;
}

export async function resolveDynamicHeaders(): Promise<Record<string, string>> {
  if (!authHeaderProvider) return {};
  return await authHeaderProvider();
}

export type UnauthorizedHandler = () => void;

let unauthorizedHandler: UnauthorizedHandler | null = null;

/**
 * Registers a callback invoked whenever a protected API call returns HTTP 401
 * so AuthContext can clear the session and force the user to re-login.
 */
export function registerUnauthorizedHandler(handler: UnauthorizedHandler | null): void {
  unauthorizedHandler = handler;
}

export function notifyUnauthorized(): void {
  unauthorizedHandler?.();
}
