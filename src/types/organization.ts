export type OrganizationStatus = 'ACTIVE' | 'SUSPENDED';

export type OrganizationTier = 'Enterprise' | 'Growth' | 'Sandbox';

export interface Organization {
  id: string;
  name: string;
  slug: string;
  domain: string;
  tier: OrganizationTier;
  memberCount: number;
  mfaEnforced: boolean;
  status: OrganizationStatus;
  createdAt: string;
}

export interface CreateOrganizationPayload {
  name: string;
  domain: string;
  tier: OrganizationTier;
  mfaEnforced: boolean;
}
