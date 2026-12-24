import { iamMockStore } from '@/src/identity/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type {
  IdentityProviderConfig,
  ProviderConnectivityResult,
  SaveProviderConfigPayload,
} from '@/src/identity/types/iam';

export const providersService = {
  async list(): Promise<IdentityProviderConfig[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return iamMockStore.listProviders();
    }

    return apiRequest<IdentityProviderConfig[]>(API_ENDPOINTS.providers.list, { method: 'GET' });
  },

  async save(payload: SaveProviderConfigPayload): Promise<IdentityProviderConfig> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 220));
      return iamMockStore.saveProvider(payload);
    }

    if (payload.id) {
      return apiRequest<IdentityProviderConfig>(API_ENDPOINTS.providers.byId(payload.id), {
        method: 'PUT',
        body: payload,
      });
    }

    return apiRequest<IdentityProviderConfig>(API_ENDPOINTS.providers.create, {
      method: 'POST',
      body: payload,
    });
  },

  async testConnectivity(providerId: string): Promise<ProviderConnectivityResult> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 260));
      return iamMockStore.testProviderConnectivity(providerId);
    }

    return apiRequest<ProviderConnectivityResult>(
      API_ENDPOINTS.providers.testConnectivity(providerId),
      { method: 'POST' }
    );
  },
};
