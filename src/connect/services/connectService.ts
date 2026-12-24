import { connectMockStore } from '@/src/connect/mocks/connectMock';
import type {
  ConnectApplication,
  ConnectComponentCatalogItem,
  ConnectConfigProperty,
  ConnectDashboardSummary,
  ConnectDeployment,
  ConnectEnvironmentName,
  ConnectEnvironmentRecord,
  ConnectPipelineConfig,
  ConnectPipelineRun,
  ConnectPlatformSettings,
  ConnectRepository,
  ConnectRoute,
  ConnectRuntimeGlobalConfig,
  CreateConnectAppWizardPayload,
} from '@/src/connect/types/connect';

/**
 * Placeholder mode is intentionally enabled while Torana Connect backend APIs
 * are out of scope. Replace each branch below with `apiRequest(API_ENDPOINTS.connect.*)`
 * when connecting to the Spring Boot control plane.
 */
const USE_CONNECT_PLACEHOLDER = true;

const wait = (ms = 140) => new Promise((resolve) => setTimeout(resolve, ms));

export const connectService = {
  async getDashboard(): Promise<ConnectDashboardSummary> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(120);
      return connectMockStore.getDashboard();
    }
    throw new Error('Connect backend API not configured.');
  },

  async listApplications(): Promise<ConnectApplication[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(120);
      return connectMockStore.listApplications();
    }
    throw new Error('Connect backend API not configured.');
  },

  async getApplication(idOrAppId: string): Promise<ConnectApplication | null> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.getApplication(idOrAppId);
    }
    throw new Error('Connect backend API not configured.');
  },

  async createApplication(payload: CreateConnectAppWizardPayload, actor: string): Promise<ConnectApplication> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(320);
      return connectMockStore.createApplication(payload, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async updateApplicationProperties(
    appId: string,
    properties: ConnectConfigProperty[],
    actor: string
  ): Promise<ConnectApplication> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(180);
      return connectMockStore.updateApplicationProperties(appId, properties, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async updateApplicationStatus(
    appId: string,
    status: ConnectApplication['status'],
    actor: string
  ): Promise<ConnectApplication> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(180);
      return connectMockStore.updateApplicationStatus(appId, status, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async listRoutes(appId?: string): Promise<ConnectRoute[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.listRoutes(appId);
    }
    throw new Error('Connect backend API not configured.');
  },

  async listComponents(): Promise<ConnectComponentCatalogItem[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.listComponents();
    }
    throw new Error('Connect backend API not configured.');
  },

  async listRepositories(): Promise<ConnectRepository[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.listRepositories();
    }
    throw new Error('Connect backend API not configured.');
  },

  async syncRepository(repoId: string, actor: string): Promise<ConnectRepository> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(240);
      return connectMockStore.syncRepository(repoId, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async addRepository(
    input: {
      name: string;
      organization: string;
      visibility: 'Private' | 'Internal' | 'Public';
      defaultBranch: string;
      connectedAppId: string | null;
    },
    actor: string
  ): Promise<ConnectRepository> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(220);
      return connectMockStore.addRepository(input, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async listDeployments(appId?: string): Promise<ConnectDeployment[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.listDeployments(appId);
    }
    throw new Error('Connect backend API not configured.');
  },

  async triggerDeployment(payload: {
    appId: string;
    environment: ConnectEnvironmentName;
    version: string;
    action: 'DEPLOY' | 'REDEPLOY' | 'ROLLBACK';
    actor: string;
    notes?: string;
  }): Promise<ConnectDeployment> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(300);
      return connectMockStore.triggerDeployment(payload);
    }
    throw new Error('Connect backend API not configured.');
  },

  async listPipelineRuns(): Promise<ConnectPipelineRun[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.listPipelineRuns();
    }
    throw new Error('Connect backend API not configured.');
  },

  async triggerPipelineRun(appId: string, branch: string, actor: string): Promise<ConnectPipelineRun> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(280);
      return connectMockStore.triggerPipelineRun(appId, branch, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async getPipelineConfig(): Promise<ConnectPipelineConfig> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(80);
      return connectMockStore.getPipelineConfig();
    }
    throw new Error('Connect backend API not configured.');
  },

  async savePipelineConfig(config: ConnectPipelineConfig, actor: string): Promise<ConnectPipelineConfig> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(180);
      return connectMockStore.savePipelineConfig(config, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async listEnvironments(): Promise<ConnectEnvironmentRecord[]> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(100);
      return connectMockStore.listEnvironments();
    }
    throw new Error('Connect backend API not configured.');
  },

  async getRuntimeGlobalConfig(): Promise<ConnectRuntimeGlobalConfig> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(80);
      return connectMockStore.getRuntimeGlobalConfig();
    }
    throw new Error('Connect backend API not configured.');
  },

  async saveRuntimeGlobalConfig(
    config: ConnectRuntimeGlobalConfig,
    actor: string
  ): Promise<ConnectRuntimeGlobalConfig> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(160);
      return connectMockStore.saveRuntimeGlobalConfig(config, actor);
    }
    throw new Error('Connect backend API not configured.');
  },

  async getPlatformSettings(): Promise<ConnectPlatformSettings> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(80);
      return connectMockStore.getPlatformSettings();
    }
    throw new Error('Connect backend API not configured.');
  },

  async savePlatformSettings(
    settings: ConnectPlatformSettings,
    actor: string
  ): Promise<ConnectPlatformSettings> {
    if (USE_CONNECT_PLACEHOLDER) {
      await wait(160);
      return connectMockStore.savePlatformSettings(settings, actor);
    }
    throw new Error('Connect backend API not configured.');
  },
};
