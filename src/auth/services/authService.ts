import { registerAuthHeaderProvider } from '@/src/shared/config/apiConfig';
import {
  API_CONFIG,
  API_ENDPOINTS,
  ApiError,
  apiRequest,
  buildOAuthAuthorizationUrl,
} from '@/src/shared/services/apiClient';
import type {
  AuthProviderType,
  ConsoleOperator,
  EmailLoginPayload,
  SignUpPayload,
  ToranaSessionMetadata,
} from '@/src/auth/types/auth';

const SESSION_STORAGE_KEY = 'torana_console_session';
const ACCESS_TOKEN_STORAGE_KEY = 'torana_access_token';
const UNIMPLEMENTED_STATUS_CODES = new Set([404, 405, 501]);

type AuthApiResponse =
  | ToranaSessionMetadata
  | (ConsoleOperator & { accessToken?: string; token?: string })
  | {
      accessToken?: string;
      token?: string;
      operator?: ConsoleOperator;
      user?: ConsoleOperator;
      session?: ToranaSessionMetadata;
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

function mapSessionMetadataToOperator(
  meta: ToranaSessionMetadata,
  cached: ConsoleOperator | null
): ConsoleOperator {
  const matchesCached =
    cached !== null &&
    (cached.id === meta.subject ||
      cached.email.toLowerCase() === meta.subject.toLowerCase() ||
      cached.sessionId === meta.sessionId);

  const email = matchesCached
    ? cached.email
    : meta.subject.includes('@')
      ? meta.subject
      : '';

  return {
    id: meta.subject,
    name: matchesCached ? cached.name : formatNameFromSubject(meta.subject),
    email,
    organization: matchesCached ? cached.organization : meta.orgId || 'Torana Platform',
    provider: matchesCached ? cached.provider : 'torana',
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

function readAccessToken(): string | null {
  try {
    const token = sessionStorage.getItem(ACCESS_TOKEN_STORAGE_KEY);
    return token && token.trim() ? token.trim() : null;
  } catch {
    return null;
  }
}

function writeAccessToken(token: string | null): void {
  try {
    if (token && token.trim()) {
      sessionStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token.trim());
    } else {
      sessionStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function clearStoredAuth(): void {
  writeAccessToken(null);
  writeStoredSession(null);
}

function extractAuthPayload(
  response: AuthApiResponse,
  cached: ConsoleOperator | null = null
): {
  operator: ConsoleOperator | null;
  accessToken: string | null;
} {
  const rec = response as Record<string, unknown>;
  const accessToken =
    typeof rec.accessToken === 'string'
      ? rec.accessToken
      : typeof rec.token === 'string'
        ? rec.token
        : null;

  if (isToranaSessionMetadata(response)) {
    if (isSessionExpired(response.expiresAt)) {
      return { operator: null, accessToken: null };
    }
    return { operator: mapSessionMetadataToOperator(response, cached), accessToken };
  }

  if ('session' in response && isToranaSessionMetadata(response.session)) {
    if (isSessionExpired(response.session.expiresAt)) {
      return { operator: null, accessToken: null };
    }
    return { operator: mapSessionMetadataToOperator(response.session, cached), accessToken };
  }

  if ('operator' in response && response.operator) {
    return { operator: response.operator, accessToken };
  }
  if ('user' in response && response.user) {
    return { operator: response.user, accessToken };
  }
  return { operator: response as ConsoleOperator, accessToken };
}

// Automatically send Authorization: Bearer <token> when an access token is stored.
registerAuthHeaderProvider((): Record<string, string> => {
  const token = readAccessToken();
  if (!token) return {};
  return { Authorization: `Bearer ${token}` };
});

/**
 * Auth service adapter for Spring Boot BFF session & OAuth2 endpoints.
 * React does not perform credential verification or token issuance.
 */
export const authService = {
  getAccessToken(): string | null {
    return readAccessToken();
  },

  setAccessToken(token: string | null): void {
    writeAccessToken(token);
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
        const { operator, accessToken } = extractAuthPayload(response, readStoredSession());
        if (!operator) {
          clearStoredAuth();
          return null;
        }
        if (accessToken) {
          writeAccessToken(accessToken);
        }
        writeStoredSession(operator);
        return operator;
      }
      clearStoredAuth();
      return null;
    } catch (err) {
      if (err instanceof ApiError) {
        // Missing/invalid/expired token — clear auth state so RequireAuth redirects to /login.
        if (err.status === 401 || err.status === 403) {
          clearStoredAuth();
          return null;
        }
        // Endpoint not implemented yet — preserve the last logged-in UI profile
        // until GET /auth/v1/session is added on the backend.
        if (UNIMPLEMENTED_STATUS_CODES.has(err.status)) {
          return readStoredSession();
        }
      }
      return null;
    }
  },

  async loginWithEmail(payload: EmailLoginPayload): Promise<ConsoleOperator> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 260));
      const localPart = payload.email.split('@')[0] || 'Operator';
      const formattedName = localPart
        .split(/[._-]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(' ');

      const operator: ConsoleOperator = {
        id: 'op-mock-email',
        name: formattedName || 'IAM Operator',
        email: payload.email.trim(),
        organization: 'Torana Platform',
        provider: 'credentials',
      };
      writeStoredSession(operator);
      return operator;
    }

    const response = await apiRequest<AuthApiResponse>(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: payload,
      skipAuthRedirect: true,
    });
    const { operator, accessToken } = extractAuthPayload(response);
    if (!operator) {
      clearStoredAuth();
      throw new ApiError('Session expired or invalid response from server.', 401);
    }
    if (accessToken) {
      writeAccessToken(accessToken);
    }
    writeStoredSession(operator);
    return operator;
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

    const response = await apiRequest<AuthApiResponse>(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: payload,
      skipAuthRedirect: true,
    });
    const { operator, accessToken } = extractAuthPayload(response);
    if (!operator) {
      clearStoredAuth();
      throw new ApiError('Session expired or invalid response from server.', 401);
    }
    if (accessToken) {
      writeAccessToken(accessToken);
    }
    writeStoredSession(operator);
    return operator;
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

    window.location.assign(buildOAuthAuthorizationUrl(provider));
    return null;
  },

  async logout(): Promise<void> {
    if (API_CONFIG.useMocks) {
      clearStoredAuth();
      return;
    }

    try {
      await apiRequest<void>(API_ENDPOINTS.auth.logout, {
        method: 'POST',
        skipAuthRedirect: true,
      });
    } finally {
      clearStoredAuth();
    }
  },
};
