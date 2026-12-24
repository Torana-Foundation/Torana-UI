import { iamMockStore } from '@/src/identity/mocks/iamStore';
import type { CreateOrganizationPayload, Organization } from '@/src/identity/types/organization';

export function getMockOrganizations(): Organization[] {
  return iamMockStore.getOrganizations();
}

export function createMockOrganization(payload: CreateOrganizationPayload): Organization {
  return iamMockStore.createOrganization(payload);
}
