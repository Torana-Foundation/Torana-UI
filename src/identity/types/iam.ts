export type UserStatus = 'ACTIVE' | 'INACTIVE';

export interface IamUser {
  id: string;
  name: string;
  email: string;
  type: 'LOCAL' | 'FEDERATED';
  status: UserStatus;
  organizationIds: string[];
  roleIds: string[];
  lastLoginAt: string | null;
  createdAt: string;
}

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  organizationIds: string[];
  roleIds: string[];
}

export interface UpdateUserPayload {
  id: string;
  name: string;
  organizationIds: string[];
  roleIds: string[];
}

export type AgentStatus = 'ACTIVE' | 'INACTIVE';
export type AgentType = 'SERVICE' | 'AI_AGENT' | 'WORKFLOW' | 'AUTOMATION';
export type AgentAuthMethod = 'OAUTH2_CLIENT_CREDENTIALS' | 'MTLS' | 'API_KEY';

export interface IamAgent {
  id: string;
  name: string;
  description: string;
  clientId: string;
  type: AgentType;
  authMethod: AgentAuthMethod;
  status: AgentStatus;
  organizationId: string;
  roleIds: string[];
  scopes: string[];
  lastActiveAt: string | null;
  createdAt: string;
}

export interface CreateAgentPayload {
  name: string;
  description: string;
  clientId: string;
  type: AgentType;
  authMethod: AgentAuthMethod;
  organizationId: string;
  roleIds: string[];
  scopes: string[];
}

export interface UpdateAgentPayload {
  id: string;
  name: string;
  description: string;
  type: AgentType;
  authMethod: AgentAuthMethod;
  organizationId: string;
  roleIds: string[];
  scopes: string[];
}

export interface Permission {
  id: string;
  key: string;
  name: string;
  description: string;
  category: string;
}

export interface CreatePermissionPayload {
  key: string;
  name: string;
  description: string;
  category: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissionIds: string[];
  isSystem: boolean;
  createdAt: string;
}

export interface SaveRolePayload {
  id?: string;
  name: string;
  description: string;
  permissionIds: string[];
}

export interface EffectivePermissionEntry {
  permission: Permission;
  grantedByRoles: Role[];
}

export type ProviderType = 'GITHUB' | 'LOCAL';
export type ProviderManagementMode = 'MANAGED' | 'CUSTOMER_MANAGED';
export type ProviderConfigStatus = 'CONFIGURED' | 'NEEDS_SETUP' | 'DISABLED' | 'ERROR';

/**
 * Notice: clientSecret is write-only and NEVER returned in read DTOs.
 * Only hasClientSecret indicates whether a secret is stored server-side.
 */
export interface IdentityProviderConfig {
  id: string;
  organizationId: string;
  organizationName: string;
  providerType: 'GITHUB';
  displayName: string;
  managementMode: ProviderManagementMode;
  clientId: string;
  hasClientSecret: boolean;
  callbackUrl: string;
  scopes: string[];
  enabled: boolean;
  status: ProviderConfigStatus;
  lastTestedAt: string | null;
  lastTestMessage: string | null;
  updatedAt: string;
}

export interface SaveProviderConfigPayload {
  id?: string;
  organizationId: string;
  providerType: 'GITHUB';
  displayName: string;
  managementMode: ProviderManagementMode;
  clientId: string;
  /** Write-only: send only when creating or rotating; never echoed back. */
  clientSecret?: string;
  callbackUrl: string;
  scopes: string[];
  enabled: boolean;
}

export interface ProviderConnectivityResult {
  providerId: string;
  reachable: boolean;
  latencyMs: number;
  status: ProviderConfigStatus;
  message: string;
  checkedAt: string;
}

export interface RecentAuthEvent {
  id: string;
  timestamp: string;
  actorEmail: string;
  organizationName: string;
  provider: string;
  flow: 'LOCAL_PASSWORD' | 'GITHUB_OAUTH' | 'TOKEN_API';
  outcome: 'SUCCESS' | 'DENIED' | 'FAILURE';
  detail: string;
}

export interface DashboardOverviewSummary {
  totalOrganizations: number;
  activeOrganizations: number;
  totalUsers: number;
  activeUsers: number;
  configuredProviders: number;
  enabledProviders: number;
  recentAuthActivity: RecentAuthEvent[];
}

export interface PlaygroundTokenResult {
  accessToken: string;
  tokenType: 'Bearer';
  expiresIn: number;
  issuedAt: string;
  header: Record<string, unknown>;
  claims: Record<string, unknown>;
  providerUsed: string;
  organizationName: string;
}

export interface ProtectedApiCallResult {
  endpoint: string;
  method: string;
  statusCode: number;
  ok: boolean;
  latencyMs: number;
  responseBody: Record<string, unknown>;
}

export type OAuthAppStatus = 'ACTIVE' | 'DISABLED';

export interface OAuthAppRegistration {
  id: string;
  name: string;
  description: string;
  clientId: string;
  scopes: string[];
  status: OAuthAppStatus;
  createdAt: string;
  updatedAt: string;
}

export interface RegisterOAuthAppPayload {
  name: string;
  description: string;
  scopes: string[];
}

export interface AddOAuthAppScopesPayload {
  appId: string;
  scopes: string[];
}

