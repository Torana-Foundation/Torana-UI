import { iamMockStore } from '@/src/identity/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type { CreateUserPayload, IamUser, UpdateUserPayload } from '@/src/identity/types/iam';

export const usersService = {
  async list(): Promise<IamUser[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return iamMockStore.listUsers();
    }

    return apiRequest<IamUser[]>(API_ENDPOINTS.users.list, { method: 'GET' });
  },

  async create(payload: CreateUserPayload): Promise<IamUser> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 220));
      return iamMockStore.createUser(payload);
    }

    return apiRequest<IamUser>(API_ENDPOINTS.users.create, {
      method: 'POST',
      body: payload,
    });
  },

  async update(payload: UpdateUserPayload): Promise<IamUser> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return iamMockStore.updateUser(payload);
    }

    return apiRequest<IamUser>(API_ENDPOINTS.users.byId(payload.id), {
      method: 'PUT',
      body: payload,
    });
  },

  async toggleStatus(userId: string): Promise<IamUser> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return iamMockStore.toggleUserStatus(userId);
    }

    return apiRequest<IamUser>(API_ENDPOINTS.users.toggleStatus(userId), {
      method: 'POST',
    });
  },
};
