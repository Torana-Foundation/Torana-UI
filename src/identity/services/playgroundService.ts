import { iamMockStore } from '@/src/identity/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type { PlaygroundTokenResult, ProtectedApiCallResult } from '@/src/identity/types/iam';

export const playgroundService = {
  async testLocalLogin(params: {
    organizationId: string;
    email: string;
    password: string;
  }): Promise<PlaygroundTokenResult> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 240));
      return iamMockStore.authenticateLocal(params);
    }

    return apiRequest<PlaygroundTokenResult>(API_ENDPOINTS.playground.localLogin, {
      method: 'POST',
      body: params,
    });
  },

  async initiateGithubOAuth(params: {
    organizationId: string;
    redirectUri: string;
  }): Promise<{ authorizationUrl: string; state: string; mockCode?: string }> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      const state = `st_${Math.random().toString(36).slice(2, 10)}`;
      const mockCode = `gh_code_${Math.random().toString(36).slice(2, 10)}`;
      const providers = iamMockStore.listProviders();
      const orgProvider = providers.find(
        (p) => p.organizationId === params.organizationId && p.providerType === 'GITHUB'
      );

      if (!orgProvider || !orgProvider.enabled || orgProvider.status !== 'CONFIGURED') {
        throw new Error(
          'GitHub OAuth is not configured or is disabled for this organization. Configure it in Identity Providers first.'
        );
      }

      const authorizationUrl = `https://github.com/login/oauth/authorize?client_id=${encodeURIComponent(
        orgProvider.clientId
      )}&redirect_uri=${encodeURIComponent(
        orgProvider.callbackUrl
      )}&scope=${encodeURIComponent(orgProvider.scopes.join(' '))}&state=${state}`;

      return { authorizationUrl, state, mockCode };
    }

    return apiRequest<{ authorizationUrl: string; state: string }>(
      API_ENDPOINTS.playground.githubAuthorize,
      {
        method: 'POST',
        body: params,
      }
    );
  },

  async handleGithubCallback(params: {
    organizationId: string;
    code: string;
    state: string;
    githubEmail?: string;
  }): Promise<PlaygroundTokenResult> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 240));
      return iamMockStore.completeGithubOAuthCallback({
        organizationId: params.organizationId,
        code: params.code,
        githubEmail: params.githubEmail,
      });
    }

    return apiRequest<PlaygroundTokenResult>(API_ENDPOINTS.playground.githubCallback, {
      method: 'POST',
      body: params,
    });
  },

  async callProtectedApi(params: {
    token: string | null;
    endpoint: string;
    requiredPermission: string;
  }): Promise<ProtectedApiCallResult> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return iamMockStore.callProtectedApi(params);
    }

    return apiRequest<ProtectedApiCallResult>(API_ENDPOINTS.playground.protectedCall, {
      method: 'POST',
      body: { endpoint: params.endpoint, requiredPermission: params.requiredPermission },
      headers: params.token ? { Authorization: `Bearer ${params.token}` } : undefined,
    });
  },
};
