export type ForgeEnvironment = 'Development' | 'Staging' | 'Production';
export type ForgeProjectStatus = 'ACTIVE' | 'DRAFT';
export type ForgeBackendType =
  | 'REST API'
  | 'GraphQL'
  | 'gRPC'
  | 'Spring Boot'
  | 'Microservice'
  | 'Worker';
export type ForgeBackendAuthMode = 'OAuth2' | 'mTLS' | 'API Key' | 'None';

export interface ForgeHumanPrincipal {
  userId?: string;
  name: string;
  email: string;
  role: string;
}

export interface ForgeDepartmentAgent {
  id: string;
  name: string;
  clientId: string;
  role: string;
  modelOrRuntime: string;
  source: 'existing' | 'new';
  existingAgentId?: string;
}

export interface ForgeBackendService {
  id: string;
  name: string;
  type: ForgeBackendType;
  baseUrl: string;
  authMode: ForgeBackendAuthMode;
  description: string;
}

export interface ForgeDepartment {
  id: string;
  name: string;
  code: string;
  description: string;
  humanPrincipal: ForgeHumanPrincipal;
  agents: ForgeDepartmentAgent[];
  backends: ForgeBackendService[];
}

export interface ForgeProject {
  id: string;
  name: string;
  slug: string;
  description: string;
  environment: ForgeEnvironment;
  status: ForgeProjectStatus;
  departments: ForgeDepartment[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateForgeProjectPayload {
  name: string;
  slug: string;
  description: string;
  environment: ForgeEnvironment;
  status: ForgeProjectStatus;
  departments: ForgeDepartment[];
}

export interface UpdateForgeProjectPayload extends CreateForgeProjectPayload {
  id: string;
}
