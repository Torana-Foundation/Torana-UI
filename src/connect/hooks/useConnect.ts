import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { connectService } from '@/src/connect/services/connectService';
import type {
  ConnectApplication,
  ConnectConfigProperty,
  ConnectEnvironmentName,
  ConnectPipelineConfig,
  ConnectPlatformSettings,
  ConnectRuntimeGlobalConfig,
  CreateConnectAppWizardPayload,
} from '@/src/connect/types/connect';

export const CONNECT_QUERY_KEYS = {
  all: ['connect'] as const,
  dashboard: ['connect', 'dashboard'] as const,
  applications: ['connect', 'applications'] as const,
  application: (id: string) => ['connect', 'application', id] as const,
  routes: (appId?: string) => ['connect', 'routes', appId ?? 'all'] as const,
  components: ['connect', 'components'] as const,
  repositories: ['connect', 'repositories'] as const,
  deployments: (appId?: string) => ['connect', 'deployments', appId ?? 'all'] as const,
  pipelines: ['connect', 'pipelines'] as const,
  pipelineConfig: ['connect', 'pipeline-config'] as const,
  environments: ['connect', 'environments'] as const,
  runtimeConfig: ['connect', 'runtime-config'] as const,
  platformSettings: ['connect', 'platform-settings'] as const,
};

export function useConnectDashboard() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.dashboard,
    queryFn: () => connectService.getDashboard(),
    staleTime: 10_000,
  });
}

export function useConnectApplications() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.applications,
    queryFn: () => connectService.listApplications(),
    staleTime: 10_000,
  });
}

export function useConnectApplication(idOrAppId: string | undefined) {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.application(idOrAppId ?? ''),
    queryFn: () => (idOrAppId ? connectService.getApplication(idOrAppId) : Promise.resolve(null)),
    enabled: Boolean(idOrAppId),
  });
}

export function useConnectRoutes(appId?: string) {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.routes(appId),
    queryFn: () => connectService.listRoutes(appId),
    staleTime: 10_000,
  });
}

export function useConnectComponents() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.components,
    queryFn: () => connectService.listComponents(),
    staleTime: 30_000,
  });
}

export function useConnectRepositories() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.repositories,
    queryFn: () => connectService.listRepositories(),
    staleTime: 10_000,
  });
}

export function useConnectDeployments(appId?: string) {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.deployments(appId),
    queryFn: () => connectService.listDeployments(appId),
    staleTime: 10_000,
  });
}

export function useConnectPipelines() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.pipelines,
    queryFn: () => connectService.listPipelineRuns(),
    staleTime: 10_000,
  });
}

export function useConnectPipelineConfig() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.pipelineConfig,
    queryFn: () => connectService.getPipelineConfig(),
    staleTime: 30_000,
  });
}

export function useConnectEnvironments() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.environments,
    queryFn: () => connectService.listEnvironments(),
    staleTime: 30_000,
  });
}

export function useConnectRuntimeConfig() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.runtimeConfig,
    queryFn: () => connectService.getRuntimeGlobalConfig(),
    staleTime: 30_000,
  });
}

export function useConnectPlatformSettings() {
  return useQuery({
    queryKey: CONNECT_QUERY_KEYS.platformSettings,
    queryFn: () => connectService.getPlatformSettings(),
    staleTime: 30_000,
  });
}

export function useCreateConnectApp() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ payload, actor }: { payload: CreateConnectAppWizardPayload; actor: string }) =>
      connectService.createApplication(payload, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useUpdateConnectAppProperties() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      appId,
      properties,
      actor,
    }: {
      appId: string;
      properties: ConnectConfigProperty[];
      actor: string;
    }) => connectService.updateApplicationProperties(appId, properties, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useUpdateConnectAppStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      appId,
      status,
      actor,
    }: {
      appId: string;
      status: ConnectApplication['status'];
      actor: string;
    }) => connectService.updateApplicationStatus(appId, status, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useTriggerConnectDeployment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: {
      appId: string;
      environment: ConnectEnvironmentName;
      version: string;
      action: 'DEPLOY' | 'REDEPLOY' | 'ROLLBACK';
      actor: string;
      notes?: string;
    }) => connectService.triggerDeployment(payload),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useSyncConnectRepository() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ repoId, actor }: { repoId: string; actor: string }) =>
      connectService.syncRepository(repoId, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useAddConnectRepository() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      input,
      actor,
    }: {
      input: {
        name: string;
        organization: string;
        visibility: 'Private' | 'Internal' | 'Public';
        defaultBranch: string;
        connectedAppId: string | null;
      };
      actor: string;
    }) => connectService.addRepository(input, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useTriggerConnectPipeline() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ appId, branch, actor }: { appId: string; branch: string; actor: string }) =>
      connectService.triggerPipelineRun(appId, branch, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useSaveConnectPipelineConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ config, actor }: { config: ConnectPipelineConfig; actor: string }) =>
      connectService.savePipelineConfig(config, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useSaveConnectRuntimeConfig() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ config, actor }: { config: ConnectRuntimeGlobalConfig; actor: string }) =>
      connectService.saveRuntimeGlobalConfig(config, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}

export function useSaveConnectPlatformSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ settings, actor }: { settings: ConnectPlatformSettings; actor: string }) =>
      connectService.savePlatformSettings(settings, actor),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: CONNECT_QUERY_KEYS.all });
    },
  });
}
