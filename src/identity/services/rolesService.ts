import { iamMockStore } from '@/src/identity/mocks/iamStore';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type {
  CreatePermissionPayload,
  EffectivePermissionEntry,
  IamUser,
  Permission,
  Role,
  SaveRolePayload,
} from '@/src/identity/types/iam';

export const rolesService = {
  async listRoles(): Promise<Role[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      return iamMockStore.listRoles();
    }

    return apiRequest<Role[]>(API_ENDPOINTS.roles.list, { method: 'GET' });
  },

  async saveRole(payload: SaveRolePayload): Promise<Role> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return iamMockStore.saveRole(payload);
    }

    if (payload.id) {
      return apiRequest<Role>(API_ENDPOINTS.roles.byId(payload.id), {
        method: 'PUT',
        body: payload,
      });
    }

    return apiRequest<Role>(API_ENDPOINTS.roles.create, {
      method: 'POST',
      body: payload,
    });
  },

  async listPermissions(): Promise<Permission[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 150));
      return iamMockStore.listPermissions();
    }

    return apiRequest<Permission[]>(API_ENDPOINTS.permissions.list, { method: 'GET' });
  },

  async createPermission(payload: CreatePermissionPayload): Promise<Permission> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return iamMockStore.createPermission(payload);
    }

    return apiRequest<Permission>(API_ENDPOINTS.permissions.create, {
      method: 'POST',
      body: payload,
    });
  },

  async assignUserRoles(userId: string, roleIds: string[]): Promise<IamUser> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return iamMockStore.assignUserRoles(userId, roleIds);
    }

    return apiRequest<IamUser>(API_ENDPOINTS.users.roles(userId), {
      method: 'PUT',
      body: { roleIds },
    });
  },

  async getEffectivePermissions(userId: string): Promise<EffectivePermissionEntry[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 120));
      return iamMockStore.getEffectivePermissions(userId);
    }

    return apiRequest<EffectivePermissionEntry[]>(API_ENDPOINTS.users.effectivePermissions(userId), {
      method: 'GET',
    });
  },
};
