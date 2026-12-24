import {
  API_CONFIG,
  API_ENDPOINTS,
  apiRequest,
  buildOAuthAuthorizationUrl,
} from '@/src/shared/services/apiClient';
import type {
  AuthProviderType,
  ConsoleOperator,
  EmailLoginPayload,
  SignUpPayload,
} from '@/src/auth/types/auth';

const MOCK_SESSION_KEY = 'torana_console_session';

function readMockSession(): ConsoleOperator | null {
  try {
    const raw = sessionStorage.getItem(MOCK_SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ConsoleOperator;
  } catch {
    return null;
  }
}

function writeMockSession(operator: ConsoleOperator | null): void {
  try {
    if (operator) {
      sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(operator));
    } else {
      sessionStorage.removeItem(MOCK_SESSION_KEY);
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
    if (API_CONFIG.useMocks) {
      return readMockSession();
    }

    try {
      return await apiRequest<ConsoleOperator>(API_ENDPOINTS.auth.session, { method: 'GET' });
    } catch {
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
      writeMockSession(operator);
      return operator;
    }

    return apiRequest<ConsoleOperator>(API_ENDPOINTS.auth.login, {
      method: 'POST',
      body: payload,
    });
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
      writeMockSession(operator);
      return operator;
    }

    return apiRequest<ConsoleOperator>(API_ENDPOINTS.auth.register, {
      method: 'POST',
      body: payload,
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
      writeMockSession(operator);
      return operator;
    }

    window.location.assign(buildOAuthAuthorizationUrl(provider));
    return null;
  },

  async logout(): Promise<void> {
    if (API_CONFIG.useMocks) {
      writeMockSession(null);
      return;
    }

    await apiRequest<void>(API_ENDPOINTS.auth.logout, { method: 'POST' });
  },
};
