import { iamMockStore } from '@/src/identity/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type {
  AddOAuthAppScopesPayload,
  OAuthAppRegistration,
  RegisterOAuthAppPayload,
} from '@/src/identity/types/iam';

export const oauthAppsService = {
  async list(): Promise<OAuthAppRegistration[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return iamMockStore.listOAuthApps();
    }

    return apiRequest<OAuthAppRegistration[]>(API_ENDPOINTS.oauthApps.list, { method: 'GET' });
  },

  async register(payload: RegisterOAuthAppPayload): Promise<OAuthAppRegistration> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return iamMockStore.registerOAuthApp(payload);
    }

    return apiRequest<OAuthAppRegistration>(API_ENDPOINTS.oauthApps.create, {
      method: 'POST',
      body: payload,
    });
  },

  async addScopes(payload: AddOAuthAppScopesPayload): Promise<OAuthAppRegistration> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return iamMockStore.addOAuthAppScopes(payload);
    }

    return apiRequest<OAuthAppRegistration>(API_ENDPOINTS.oauthApps.addScopes(payload.appId), {
      method: 'POST',
      body: { scopes: payload.scopes },
    });
  },
};
