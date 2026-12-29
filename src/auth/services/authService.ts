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
} from '@/src/auth/types/auth';

const SESSION_STORAGE_KEY = 'torana_console_session';
const UNIMPLEMENTED_STATUS_CODES = new Set([404, 405, 501]);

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

/**
 * Auth service adapter for Spring Boot BFF session & OAuth2 endpoints.
 * React does not perform credential verification or token issuance.
 */
export const authService = {
  async getSession(): Promise<ConsoleOperator | null> {
    if (API_CONFIG.useMocks || !API_CONFIG.sessionEndpointEnabled) {
      return readStoredSession();
    }

    try {
      const operator = await apiRequest<ConsoleOperator>(API_ENDPOINTS.auth.session, {
        method: 'GET',
      });
      if (operator) {
        writeStoredSession(operator);
        return operator;
      }
      writeStoredSession(null);
      return null;
    } catch (err) {
      if (err instanceof ApiError) {
        // Backend explicitly rejected the session — clear any cached profile.
        if (err.status === 401 || err.status === 403) {
          writeStoredSession(null);
          return null;
        }
        // Endpoint not implemented yet — preserve the last logged-in UI profile
        // until GET /v1/auth/session is added on the backend.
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

    const operator = await apiRequest<ConsoleOperator>(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: payload,
    });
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

    const operator = await apiRequest<ConsoleOperator>(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: payload,
    });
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
      writeStoredSession(null);
      return;
    }

    try {
      await apiRequest<void>(API_ENDPOINTS.auth.logout, { method: 'POST' });
    } finally {
      writeStoredSession(null);
    }
  },
};
