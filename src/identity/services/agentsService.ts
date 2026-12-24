import { agentsMockStore } from '@/src/identity/mocks/agentsMock';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/shared/services/apiClient';
import type { CreateAgentPayload, IamAgent, UpdateAgentPayload } from '@/src/identity/types/iam';

export const agentsService = {
  async list(): Promise<IamAgent[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 160));
      return agentsMockStore.list();
    }

    return apiRequest<IamAgent[]>(API_ENDPOINTS.agents.list, { method: 'GET' });
  },

  async create(payload: CreateAgentPayload): Promise<IamAgent> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 220));
      return agentsMockStore.create(payload);
    }

    return apiRequest<IamAgent>(API_ENDPOINTS.agents.create, {
      method: 'POST',
      body: payload,
    });
  },

  async update(payload: UpdateAgentPayload): Promise<IamAgent> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 200));
      return agentsMockStore.update(payload);
    }

    return apiRequest<IamAgent>(API_ENDPOINTS.agents.byId(payload.id), {
      method: 'PUT',
      body: payload,
    });
  },

  async toggleStatus(agentId: string): Promise<IamAgent> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return agentsMockStore.toggleStatus(agentId);
    }

    return apiRequest<IamAgent>(API_ENDPOINTS.agents.toggleStatus(agentId), {
      method: 'POST',
    });
  },
};
