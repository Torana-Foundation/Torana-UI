import { registerAuthHeaderProvider } from '@/src/shared/config/apiConfig';
import {
  API_CONFIG,
  API_ENDPOINTS,
  ApiError,
  apiRequest,
  buildApiUrl,
} from '@/src/shared/services/apiClient';
import type {
  AuthProviderType,
  ConsoleOperator,
  EmailLoginPayload,
  SignUpPayload,
  ToranaAuthenticationProvider,
  ToranaAuthorizationRequestMetadata,
  ToranaAuthorizationResponseMetadata,
  ToranaRequestMetaData,
  ToranaResponseMetaData,
  ToranaSessionMetadata,
} from '@/src/auth/types/auth';

const SESSION_STORAGE_KEY = 'torana_console_session';
const ACCESS_TOKEN_STORAGE_KEY = 'torana_access_token';
const REFRESH_TOKEN_STORAGE_KEY = 'torana_refresh_token';
const UNIMPLEMENTED_STATUS_CODES = new Set([404, 405, 501]);

type AuthApiResponse =
  | ToranaSessionMetadata
  | ToranaResponseMetaData
  | (ConsoleOperator & { accessToken?: string; refreshToken?: string; token?: string })
  | {
      accessToken?: string;
      refreshToken?: string;
      token?: string;
      operator?: ConsoleOperator;
      user?: ConsoleOperator;
      session?: ToranaSessionMetadata;
      redirectUrl?: string;
    };

function isToranaSessionMetadata(value: unknown): value is ToranaSessionMetadata {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate.sessionId === 'string' && typeof candidate.subject === 'string';
}

function isSessionExpired(expiresAt: string | undefined): boolean {
  if (!expiresAt) return false;
  const expiresMs = Date.parse(expiresAt);
  return Number.isFinite(expiresMs) && expiresMs <= Date.now();
}

function formatNameFromSubject(subject: string): string {
  const localPart = subject.includes('@') ? subject.split('@')[0] : subject;
  const formatted = localPart
    .split(/[._-]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
  return formatted || 'Torana Operator';
}

function mapProviderToBackend(
  provider: Extract<AuthProviderType, 'torana' | 'google' | 'github'>
): ToranaAuthenticationProvider {
  if (provider === 'google') return 'GOOGLE';
  if (provider === 'github') return 'GITHUB';
  return 'LOCAL';
}

function mapSessionMetadataToOperator(
  meta: ToranaSessionMetadata,
  cached: ConsoleOperator | null
): ConsoleOperator {
  const matchesCached =
    cached !== null &&
    (cached.id === meta.subject ||
      cached.email.toLowerCase() === meta.subject.toLowerCase() ||
      cached.sessionId === meta.sessionId);

  const email =
    meta.email?.trim() ||
    (matchesCached
      ? cached.email
      : meta.subject.includes('@')
        ? meta.subject
        : '');

  const name =
    meta.name?.trim() ||
    (matchesCached ? cached.name : formatNameFromSubject(meta.subject));

  const provider: ConsoleOperator['provider'] =
    meta.orgId?.toLowerCase() === 'github'
      ? 'github'
      : matchesCached
        ? cached.provider
        : 'torana';

  return {
    id: meta.subject,
    name,
    email,
    organization: matchesCached ? cached.organization : meta.orgId || 'Torana Platform',
    provider,
    sessionId: meta.sessionId,
    orgId: meta.orgId,
    sessionCreatedAt: meta.createdAt,
    sessionExpiresAt: meta.expiresAt,
  };
}

function readStoredSession(): ConsoleOperator | null {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConsoleOperator;
  } catch {
    return null;
  }
}

function writeStoredSession(operator: ConsoleOperator | null): void {
  try {
    if (operator) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(operator));
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function readStorageItem(key: string): string | null {
  try {
    const value = sessionStorage.getItem(key);
    return value && value.trim() ? value.trim() : null;
  } catch {
    return null;
  }
}

function writeStorageItem(key: string, value: string | null): void {
  try {
    if (value && value.trim()) {
      sessionStorage.setItem(key, value.trim());
    } else {
      sessionStorage.removeItem(key);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function clearStoredAuth(): void {
  writeStorageItem(ACCESS_TOKEN_STORAGE_KEY, null);
  writeStorageItem(REFRESH_TOKEN_STORAGE_KEY, null);
  writeStoredSession(null);
}

function storeTokens(accessToken: string | null | undefined, refreshToken: string | null | undefined): void {
  if (accessToken) {
    writeStorageItem(ACCESS_TOKEN_STORAGE_KEY, accessToken);
  }
  if (refreshToken) {
    writeStorageItem(REFRESH_TOKEN_STORAGE_KEY, refreshToken);
  }
}

function createOAuthState(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `torana-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function extractAuthPayload(
  response: AuthApiResponse,
  cached: ConsoleOperator | null = null
): {
  operator: ConsoleOperator | null;
  accessToken: string | null;
  refreshToken: string | null;
  redirectUrl: string | null;
} {
  const rec = response as Record<string, unknown>;
  const accessToken =
    typeof rec.accessToken === 'string'
      ? rec.accessToken
      : typeof rec.token === 'string'
        ? rec.token
        : null;
  const refreshToken = typeof rec.refreshToken === 'string' ? rec.refreshToken : null;
  const redirectUrl =
    typeof rec.authorizationUrl === 'string'
      ? rec.authorizationUrl
      : typeof rec.redirectUrl === 'string'
        ? rec.redirectUrl
        : null;

  if (isToranaSessionMetadata(response)) {
    if (isSessionExpired(response.expiresAt)) {
      return { operator: null, accessToken: null, refreshToken: null, redirectUrl: null };
    }
    return {
      operator: mapSessionMetadataToOperator(response, cached),
      accessToken,
      refreshToken,
      redirectUrl,
    };
  }

  if ('session' in response && isToranaSessionMetadata(response.session)) {
    if (isSessionExpired(response.session.expiresAt)) {
      return { operator: null, accessToken: null, refreshToken: null, redirectUrl: null };
    }
    return {
      operator: mapSessionMetadataToOperator(response.session, cached),
      accessToken,
      refreshToken,
      redirectUrl,
    };
  }

  if ('operator' in response && response.operator) {
    return { operator: response.operator, accessToken, refreshToken, redirectUrl };
  }
  if ('user' in response && response.user) {
    return { operator: response.user, accessToken, refreshToken, redirectUrl };
  }
  if (typeof rec.id === 'string' && typeof rec.email === 'string') {
    return { operator: response as ConsoleOperator, accessToken, refreshToken, redirectUrl };
  }
  return { operator: null, accessToken, refreshToken, redirectUrl };
}

/**
 * Posts ToranaRequestMetaData to `/auth/v1/login` or `/auth/v1/login/local`.
 * Handles both JSON token responses (200) and backend redirects (302).
 */
async function postLoginRequest(
  endpoint: string,
  payload: ToranaRequestMetaData
): Promise<{
  response: AuthApiResponse | null;
  redirectLocation: string | null;
}> {
  const res = await fetch(buildApiUrl(endpoint), {
    method: 'POST',
    credentials: API_CONFIG.credentials,
    redirect: 'manual',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (res.type === 'opaqueredirect' || (res.status >= 300 && res.status < 400)) {
    const location = res.headers.get('Location');
    return { response: null, redirectLocation: location };
  }

  if (!res.ok) {
    let message = `Authentication failed with status ${res.status}`;
    try {
      const body = (await res.json()) as { message?: string; detail?: string; error?: string };
      message = body.message ?? body.detail ?? body.error ?? message;
    } catch {
      // Ignore non-JSON error bodies
    }
    throw new ApiError(message, res.status);
  }

  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    const text = await res.text();
    return {
      response: text ? (JSON.parse(text) as AuthApiResponse) : null,
      redirectLocation: null,
    };
  }

  return {
    response: (await res.json()) as AuthApiResponse,
    redirectLocation: null,
  };
}

// Automatically send Authorization: Bearer <accessToken> when a token is stored.
registerAuthHeaderProvider((): Record<string, string> => {
  const token = readStorageItem(ACCESS_TOKEN_STORAGE_KEY);
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
});

/**
 * Auth service adapter aligned with the Torana backend OpenAPI contract (`/auth/v1/*`).
 */
export const authService = {
  getAccessToken(): string | null {
    return readStorageItem(ACCESS_TOKEN_STORAGE_KEY);
  },

  setAccessToken(token: string | null): void {
    writeStorageItem(ACCESS_TOKEN_STORAGE_KEY, token);
  },

  getRefreshToken(): string | null {
    return readStorageItem(REFRESH_TOKEN_STORAGE_KEY);
  },

  clearSession(): void {
    clearStoredAuth();
  },

  async getSession(): Promise<ConsoleOperator | null> {
    if (API_CONFIG.useMocks || !API_CONFIG.sessionEndpointEnabled) {
      const cached = readStoredSession();
      if (cached && isSessionExpired(cached.sessionExpiresAt)) {
        clearStoredAuth();
        return null;
      }
      return cached;
    }

    try {
      const response = await apiRequest<AuthApiResponse>(API_ENDPOINTS.auth.session, {
        method: 'GET',
        skipAuthRedirect: true,
      });
      if (response) {
        const { operator, accessToken, refreshToken } = extractAuthPayload(
          response,
          readStoredSession()
        );
        if (!operator) {
          clearStoredAuth();
          return null;
        }
        storeTokens(accessToken, refreshToken);
        writeStoredSession(operator);
        return operator;
      }
      clearStoredAuth();
      return null;
    } catch (err) {
      if (err instanceof ApiError) {
        // Missing, malformed, expired, or unknown bearer token — force re-login.
        if (err.status === 401 || err.status === 403) {
          clearStoredAuth();
          return null;
        }
        // Endpoint not implemented yet — preserve cached profile.
        if (UNIMPLEMENTED_STATUS_CODES.has(err.status)) {
          return readStoredSession();
        }
      }
      return null;
    }
  },

  async loginWithEmail(payload: EmailLoginPayload): Promise<ConsoleOperator> {
    const email = payload.email.trim();
    const orgID = payload.orgID?.trim() || API_CONFIG.defaultOrgId;

    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 260));
      const operator: ConsoleOperator = {
        id: 'op-mock-email',
        name: formatNameFromSubject(email),
        email,
        organization: orgID === 'torana-default' ? 'Torana Platform' : orgID,
        provider: 'credentials',
      };
      writeStoredSession(operator);
      return operator;
    }

    const requestBody: ToranaRequestMetaData = {
      authenticationProvider: 'LOCAL',
      actorType: 'HUMAN',
      requestedBy: email,
      requestedFor: email,
      state: createOAuthState(),
      orgID,
    };

    const { response, redirectLocation } = await postLoginRequest(
      API_ENDPOINTS.auth.loginLocal,
      requestBody
    );

    if (redirectLocation) {
      window.location.assign(redirectLocation);
      throw new ApiError('Redirecting to authentication provider...', 302);
    }

    const fallbackProfile: ConsoleOperator = {
      id: email,
      name: formatNameFromSubject(email),
      email,
      organization: orgID,
      provider: 'credentials',
      orgId: orgID,
    };

    if (response) {
      const { operator, accessToken, refreshToken, redirectUrl } = extractAuthPayload(
        response,
        fallbackProfile
      );
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        throw new ApiError('Redirecting to authentication provider...', 302);
      }
      storeTokens(accessToken, refreshToken);
      if (operator) {
        writeStoredSession(operator);
        return operator;
      }
      if (accessToken) {
        writeStoredSession(fallbackProfile);
        const sessionOperator = await this.getSession();
        return sessionOperator ?? fallbackProfile;
      }
    }

    writeStoredSession(fallbackProfile);
    const sessionOperator = await this.getSession();
    return sessionOperator ?? fallbackProfile;
  },

  async signUpWithEmail(payload: SignUpPayload): Promise<ConsoleOperator> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 300));
      const operator: ConsoleOperator = {
        id: 'op-mock-signup',
        name: payload.name.trim(),
        email: payload.email.trim(),
        organization: payload.organization.trim() || 'Torana Platform',
        provider: 'credentials',
      };
      writeStoredSession(operator);
      return operator;
    }

    // Backend OpenAPI spec currently shares /auth/v1/login/local for local auth.
    return this.loginWithEmail({
      email: payload.email,
      password: payload.password,
      orgID: payload.organization.trim() || API_CONFIG.defaultOrgId,
    });
  },

  async loginWithOAuthProvider(
    provider: Extract<AuthProviderType, 'torana' | 'google' | 'github'>
  ): Promise<ConsoleOperator | null> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 280));
      const mockProfiles: Record<
        Extract<AuthProviderType, 'torana' | 'google' | 'github'>,
        ConsoleOperator
      > = {
        torana: {
          id: 'op-mock-torana',
          name: 'Torana Operator',
          email: 'operator@torana.io',
          organization: 'Torana Platform',
          provider: 'torana',
        },
        google: {
          id: 'op-mock-google',
          name: 'Aarav Sharma',
          email: 'a.sharma@torana.io',
          organization: 'Torana Platform',
          provider: 'google',
        },
        github: {
          id: 'op-mock-github',
          name: 'Kavya Patel',
          email: 'k.patel@torana.io',
          organization: 'Torana Platform',
          provider: 'github',
        },
      };

      const operator = mockProfiles[provider];
      writeStoredSession(operator);
      return operator;
    }

    const requestBody: ToranaRequestMetaData = {
      authenticationProvider: mapProviderToBackend(provider),
      actorType: 'HUMAN',
      state: createOAuthState(),
      orgID: provider === 'github' ? API_CONFIG.githubOrgId : API_CONFIG.defaultOrgId,
    };

    const { response, redirectLocation } = await postLoginRequest(
      API_ENDPOINTS.auth.login,
      requestBody
    );

    if (redirectLocation) {
      window.location.assign(redirectLocation);
      return null;
    }

    if (response) {
      const { operator, accessToken, refreshToken, redirectUrl } = extractAuthPayload(
        response,
        readStoredSession()
      );
      if (redirectUrl) {
        window.location.assign(redirectUrl);
        return null;
      }
      storeTokens(accessToken, refreshToken);
      if (operator) {
        writeStoredSession(operator);
        return operator;
      }
      if (accessToken) {
        return await this.getSession();
      }
    }

    return await this.getSession();
  },

  async handleCallback(state: string, code: string): Promise<ConsoleOperator | null> {
    if (API_CONFIG.useMocks) {
      return readStoredSession();
    }

    const response = await apiRequest<ToranaResponseMetaData>(API_ENDPOINTS.auth.callback, {
      method: 'GET',
      params: { state, code },
      skipAuthRedirect: true,
    });

    storeTokens(response?.accessToken, response?.refreshToken);
    if (!response?.accessToken) {
      throw new ApiError(response?.message ?? 'No access token returned by callback.', 401);
    }

    return await this.getSession();
  },

  async validateToken(accessToken?: string): Promise<ToranaResponseMetaData> {
    const token = accessToken ?? readStorageItem(ACCESS_TOKEN_STORAGE_KEY) ?? '';
    return apiRequest<ToranaResponseMetaData>(API_ENDPOINTS.auth.validate, {
      method: 'POST',
      skipAuthRedirect: true,
      body: {
        authenticationProvider: 'LOCAL',
        orgID: API_CONFIG.defaultOrgId,
        accessToken: token,
      } satisfies ToranaRequestMetaData,
    });
  },

  async refreshToken(refreshToken?: string): Promise<ToranaResponseMetaData> {
    const token = refreshToken ?? readStorageItem(REFRESH_TOKEN_STORAGE_KEY) ?? '';
    const response = await apiRequest<ToranaResponseMetaData>(API_ENDPOINTS.auth.refresh, {
      method: 'POST',
      skipAuthRedirect: true,
      body: {
        authenticationProvider: 'LOCAL',
        orgID: API_CONFIG.defaultOrgId,
        refreshToken: token,
      } satisfies ToranaRequestMetaData,
    });
    storeTokens(response?.accessToken, response?.refreshToken);
    return response;
  },

  async authorise(
    payload: ToranaAuthorizationRequestMetadata
  ): Promise<ToranaAuthorizationResponseMetadata> {
    return apiRequest<ToranaAuthorizationResponseMetadata>(API_ENDPOINTS.auth.authorise, {
      method: 'POST',
      body: payload,
    });
  },

  async logout(): Promise<void> {
    clearStoredAuth();
  },
};
