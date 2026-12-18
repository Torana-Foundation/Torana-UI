import { createMockOrganization, getMockOrganizations } from '@/src/mocks/organizationsMock';
import { API_CONFIG, API_ENDPOINTS, apiRequest } from '@/src/services/apiClient';
import type { CreateOrganizationPayload, Organization } from '@/src/types/organization';

export const organizationsService = {
  async list(): Promise<Organization[]> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 180));
      return getMockOrganizations();
    }

    return apiRequest<Organization[]>(API_ENDPOINTS.organizations.list, {
      method: 'GET',
    });
  },

  async create(payload: CreateOrganizationPayload): Promise<Organization> {
    if (API_CONFIG.useMocks) {
      await new Promise((resolve) => setTimeout(resolve, 220));
      return createMockOrganization(payload);
    }

    return apiRequest<Organization>(API_ENDPOINTS.organizations.create, {
      method: 'POST',
      body: payload,
    });
  },
};
