import { forgeMockStore } from '@/src/forge/mocks/forgeMock';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type {
  CreateForgeProjectPayload,
  ForgeProject,
  UpdateForgeProjectPayload,
} from '@/src/forge/types/forge';

export const forgeService = {
  async listProjects(): Promise<ForgeProject[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 140));
      return forgeMockStore.list();
    }
    return apiRequest<ForgeProject[]>(API_ENDPOINTS.forge.projects, { method: 'GET' });
  },

  async createProject(payload: CreateForgeProjectPayload): Promise<ForgeProject> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return forgeMockStore.create(payload);
    }
    return apiRequest<ForgeProject>(API_ENDPOINTS.forge.projects, {
      method: 'POST',
      body: payload,
    });
  },

  async updateProject(payload: UpdateForgeProjectPayload): Promise<ForgeProject> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return forgeMockStore.update(payload);
    }
    return apiRequest<ForgeProject>(API_ENDPOINTS.forge.projectById(payload.id), {
      method: 'PUT',
      body: payload,
    });
  },

  async deleteProject(projectId: string): Promise<void> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 140));
      forgeMockStore.remove(projectId);
      return;
    }
    await apiRequest<void>(API_ENDPOINTS.forge.projectById(projectId), { method: 'DELETE' });
  },
};
