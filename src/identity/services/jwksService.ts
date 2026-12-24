import { jwksMockStore } from '@/src/identity/mocks/jwksMock';
import { API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type {
  JwksDocument,
  JwksHubOverview,
  KeyRotationHistoryEntry,
  RotateKeyPayload,
  RotateKeyResult,
  SigningKeyRecord,
} from '@/src/identity/types/jwks';

/**
 * Placeholder-mode switch for Signing Keys & JWKS operations.
 * Keep `true` until the Torana Identity backend signing-key endpoints are live.
 * Flipping this to `false` routes all operations through `apiRequest(...)`.
 */
const USE_JWKS_PLACEHOLDER = true;

export const jwksService = {
  async getOverview(): Promise<JwksHubOverview> {
    if (USE_JWKS_PLACEHOLDER) {
      await new Promise((resolve) => setTimeout(resolve, 140));
      return jwksMockStore.getOverview();
    }

    return apiRequest<JwksHubOverview>(API_ENDPOINTS.jwks.overview, { method: 'GET' });
  },

  async listSigningKeys(): Promise<SigningKeyRecord[]> {
    if (USE_JWKS_PLACEHOLDER) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return jwksMockStore.listSigningKeys();
    }

    return apiRequest<SigningKeyRecord[]>(API_ENDPOINTS.jwks.keys, { method: 'GET' });
  },

  async getJwksDocument(): Promise<JwksDocument> {
    if (USE_JWKS_PLACEHOLDER) {
      await new Promise((resolve) => setTimeout(resolve, 120));
      return jwksMockStore.getJwksDocument();
    }

    return apiRequest<JwksDocument>(API_ENDPOINTS.jwks.document, { method: 'GET' });
  },

  async listRotationHistory(): Promise<KeyRotationHistoryEntry[]> {
    if (USE_JWKS_PLACEHOLDER) {
      await new Promise((resolve) => setTimeout(resolve, 140));
      return jwksMockStore.listRotationHistory();
    }

    return apiRequest<KeyRotationHistoryEntry[]>(API_ENDPOINTS.jwks.history, { method: 'GET' });
  },

  async getOidcDiscovery(): Promise<Record<string, unknown>> {
    if (USE_JWKS_PLACEHOLDER) {
      await new Promise((resolve) => setTimeout(resolve, 100));
      return jwksMockStore.getOidcDiscoveryDocument();
    }

    return apiRequest<Record<string, unknown>>(API_ENDPOINTS.jwks.oidcDiscovery, {
      method: 'GET',
    });
  },

  async rotateSigningKey(payload: RotateKeyPayload): Promise<RotateKeyResult> {
    if (USE_JWKS_PLACEHOLDER) {
      await new Promise((resolve) => setTimeout(resolve, 320));
      return jwksMockStore.rotateSigningKey(payload);
    }

    return apiRequest<RotateKeyResult>(API_ENDPOINTS.jwks.rotate, {
      method: 'POST',
      body: payload,
    });
  },
};
