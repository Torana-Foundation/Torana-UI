export type OrganizationStatus = 'ACTIVE' | 'SUSPENDED';

export type OrganizationTier = 'Enterprise' | 'Growth' | 'Sandbox';

export type TokenTypeKind = 'JWT' | 'OPAQUE';
export type TokenAlgorithm = 'RS256' | 'ES256' | 'HS256';

export interface TokenConfiguration {
  type: TokenTypeKind;
  algorithm: TokenAlgorithm;
  /** Token lifetime in milliseconds (e.g. 60000 or 3600000). */
  expiry: number;
}

export type AuthenticationType = 'LOCAL' | 'GITHUB' | 'OIDC' | 'SAML';

export interface AuthenticationConfig {
  type: AuthenticationType;
  enabled: boolean;
}

export type AuthorizationMode = 'CENTRAL' | 'EMBEDDED' | 'DELEGATED';
export type AuthorizationResponseType = 'METADATA' | 'DECISION' | 'TOKEN';
export type AuthZProviderType = 'RBAC' | 'ABAC' | 'OPA';

export interface AuthZProviderConfig {
  type: AuthZProviderType;
}

export interface AuthorizationConfig {
  mode: AuthorizationMode;
  responseType: AuthorizationResponseType;
  authZProviders: AuthZProviderConfig[];
}

export interface OrganizationPermission {
  name: string;
}

export interface OrganizationRoleConfig {
  name: string;
  permissions: OrganizationPermission[];
}

export interface OrganizationPrincipalRoleRef {
  name: string;
}

export interface OrganizationPrincipal {
  subject: string;
  username: string;
  email: string;
  roles: OrganizationPrincipalRoleRef[];
}

export interface Organization {
  id: string;
  orgID: number | string;
  name: string;
  slug: string;
  domain: string;
  description: string;
  tier: OrganizationTier;
  memberCount: number;
  mfaEnforced: boolean;
  status: OrganizationStatus;
  createdAt: string;
  tokenType: TokenConfiguration;
  authentication: AuthenticationConfig;
  authorization: AuthorizationConfig;
  roles: OrganizationRoleConfig[];
  principals: OrganizationPrincipal[];
}

export interface CreateOrganizationPayload {
  orgID?: number | string;
  name: string;
  domain?: string;
  description: string;
  tier?: OrganizationTier;
  mfaEnforced?: boolean;
  tokenType: TokenConfiguration;
  authentication: AuthenticationConfig;
  authorization: AuthorizationConfig;
  roles: OrganizationRoleConfig[];
  principals: OrganizationPrincipal[];
}
