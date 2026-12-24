export type ConnectAppStatus = 'DRAFT' | 'PROVISIONING' | 'ACTIVE' | 'FAILED' | 'ARCHIVED';
export type ConnectHealthStatus = 'HEALTHY' | 'DEGRADED' | 'DOWN' | 'PENDING';
export type ConnectEnvironmentName = 'Development' | 'QA' | 'UAT' | 'Production';
export type ConnectAppType = 'API Gateway' | 'Event Processor' | 'Batch Integration' | 'EDI / File Adapter' | 'SOAP/REST Bridge';
export type DeploymentStatus = 'SUCCESS' | 'PENDING' | 'RUNNING' | 'FAILURE' | 'ROLLING_BACK';
export type PipelineStatus = 'SUCCESS' | 'RUNNING' | 'FAILURE' | 'PENDING' | 'QUEUED' | 'SKIPPED';
export type RepoSyncStatus = 'SYNCED' | 'OUT_OF_SYNC' | 'PENDING' | 'ERROR';

export type CamelComponentType =
  | 'REST'
  | 'SOAP'
  | 'Kafka'
  | 'JMS'
  | 'Database'
  | 'SFTP'
  | 'HTTP'
  | 'File'
  | 'Custom Processor';

export interface ConnectRouteStep {
  id: string;
  label: string;
  kind: 'source' | 'transform' | 'validate' | 'enrich' | 'route' | 'sink';
  component: CamelComponentType;
  detail: string;
}

export interface ConnectRoute {
  id: string;
  appId: string;
  name: string;
  description: string;
  sourceEndpoint: string;
  destinationEndpoint: string;
  status: 'ACTIVE' | 'DEGRADED' | 'DISABLED';
  lastExecutedAt: string;
  messagesProcessed: number;
  errorCount: number;
  avgLatencyMs: number;
  steps: ConnectRouteStep[];
  dslYaml: string;
}

export interface ConnectConfigProperty {
  key: string;
  value: string;
  category: 'property' | 'env' | 'runtime' | 'endpoint';
  sensitive: boolean;
  description: string;
  environmentOverrides?: Partial<Record<ConnectEnvironmentName, string>>;
}

export interface ConnectSecretMapping {
  id: string;
  envKey: string;
  vaultPath: string;
  namespace: string;
  rotationIntervalDays: number;
  lastRotatedAt: string;
  accessPolicy: string;
  status: 'CONFIGURED' | 'PENDING' | 'DISABLED';
}

export interface ConnectSecurityConfig {
  toranaIdentityEnabled: boolean;
  connectionStatus: 'CONFIGURED' | 'NEEDS_SETUP' | 'DISABLED';
  serviceIdentity: string;
  oauthClientId: string;
  grantTypes: string[];
  scopes: string[];
  permissions: string[];
  tokenAlgorithm: string;
  tokenExpirySeconds: number;
  openBaoEnabled: boolean;
  openBaoStatus: 'CONFIGURED' | 'NEEDS_SETUP' | 'DISABLED';
  secretNamespace: string;
  secretPaths: string[];
}

export interface ConnectObservabilityConfig {
  structuredLogging: boolean;
  metricsEnabled: boolean;
  distributedTracing: boolean;
  openTelemetryEndpoint: string;
  datadogEnabled: boolean;
  datadogServiceTag: string;
  healthCheckPath: string;
  logLevel: 'INFO' | 'DEBUG' | 'WARN' | 'ERROR';
}

export interface ConnectCiCdConfig {
  provider: 'GitHub Actions';
  buildPipeline: string;
  testPipeline: string;
  containerRegistry: string;
  deploymentEnvironments: ConnectEnvironmentName[];
  deploymentStrategy: 'Rolling' | 'Blue/Green' | 'Canary';
}

export interface ConnectMetricPoint {
  time: string;
  requests: number;
  errors: number;
  avgLatencyMs: number;
  throughputRps: number;
}

export interface ConnectApplication {
  id: string;
  appId: string;
  name: string;
  description: string;
  appType: ConnectAppType;
  runtimeTechnology: string;
  camelVersion: string;
  javaVersion: string;
  runtimeProfile: 'Standard (2 vCPU / 4 GB)' | 'High Throughput (4 vCPU / 8 GB)' | 'Compact (1 vCPU / 2 GB)';
  currentVersion: string;
  environment: ConnectEnvironmentName;
  status: ConnectAppStatus;
  health: ConnectHealthStatus;
  repositoryUrl: string;
  githubOrg: string;
  repositoryName: string;
  repositoryVisibility: 'Private' | 'Internal' | 'Public';
  defaultBranch: string;
  projectStructure: 'Standard Maven' | 'Multi-Module Maven' | 'Gradle Kotlin DSL';
  lastDeploymentAt: string | null;
  lastUpdatedAt: string;
  messagesProcessed24h: number;
  errorRatePercent: number;
  avgResponseMs: number;
  throughputRps: number;
  selectedComponents: CamelComponentType[];
  properties: ConnectConfigProperty[];
  security: ConnectSecurityConfig;
  secretMappings: ConnectSecretMapping[];
  observability: ConnectObservabilityConfig;
  cicd: ConnectCiCdConfig;
  metricsSeries: ConnectMetricPoint[];
}

export interface ConnectComponentCatalogItem {
  id: string;
  name: CamelComponentType;
  camelArtifact: string;
  version: string;
  category: 'Messaging' | 'API & HTTP' | 'Storage & Files' | 'Data' | 'Processing';
  description: string;
  protocol: string;
  defaultConfig: Record<string, string>;
  usageNotes: string;
  usedByApps: string[];
}

export interface ConnectDeployment {
  id: string;
  appId: string;
  appName: string;
  version: string;
  environment: ConnectEnvironmentName;
  buildNumber: string;
  status: DeploymentStatus;
  initiatedBy: string;
  deployedAt: string;
  durationSeconds: number;
  strategy: 'Rolling' | 'Blue/Green' | 'Canary';
  commitSha: string;
  notes: string;
}

export interface ConnectRepository {
  id: string;
  name: string;
  organization: string;
  url: string;
  visibility: 'Private' | 'Internal' | 'Public';
  defaultBranch: string;
  lastCommitSha: string;
  lastCommitMessage: string;
  lastCommitAt: string;
  syncStatus: RepoSyncStatus;
  connectedAppId: string | null;
  connectedAppName: string | null;
}

export interface ConnectPipelineStage {
  order: number;
  name: string;
  status: PipelineStatus;
  durationSeconds: number;
  logs: string[];
}

export interface ConnectPipelineRun {
  id: string;
  pipelineName: string;
  provider: 'GitHub Actions';
  appId: string;
  appName: string;
  buildNumber: string;
  branch: string;
  commitSha: string;
  triggeredBy: string;
  status: PipelineStatus;
  startedAt: string;
  totalDurationSeconds: number;
  stages: ConnectPipelineStage[];
}

export interface ConnectPipelineConfig {
  provider: 'GitHub Actions';
  workflowFile: string;
  javaBuildTool: 'Maven' | 'Gradle';
  containerRegistry: string;
  securityScanner: 'Trivy' | 'Snyk' | 'CodeQL';
  autoDeployDev: boolean;
  requireApprovalProd: boolean;
  parallelIntegrationTests: boolean;
  healthCheckTimeoutSeconds: number;
}

export interface ConnectEnvironmentRecord {
  id: string;
  name: ConnectEnvironmentName;
  tier: 'Non-Production' | 'Production';
  region: string;
  cluster: string;
  branchMapping: string;
  secretNamespace: string;
  deploymentStatus: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  instanceCount: number;
  runtimeConfig: {
    camelVersionDefault: string;
    javaVersionDefault: string;
    jvmHeap: string;
    maxInflightExchanges: number;
    retryAttempts: number;
    logLevel: 'INFO' | 'DEBUG' | 'WARN';
  };
  observability: {
    datadogEnabled: boolean;
    tracingSampleRate: string;
    metricsScrapeInterval: string;
    alertChannel: string;
  };
  activeApps: string[];
}

export interface ConnectActivityEvent {
  id: string;
  timestamp: string;
  type: 'APP_CREATED' | 'REPO_PUBLISHED' | 'PIPELINE_RUN' | 'DEPLOYMENT' | 'CONFIG_CHANGED';
  title: string;
  actor: string;
  target: string;
  outcome: 'SUCCESS' | 'PENDING' | 'FAILURE';
}

export interface ConnectRuntimeGlobalConfig {
  defaultCamelVersion: string;
  defaultJavaVersion: string;
  defaultJvmOpts: string;
  defaultThreadPoolSize: number;
  maxRedeliveries: number;
  circuitBreakerThresholdPercent: number;
  gracefulShutdownTimeoutSec: number;
  healthEndpointPath: string;
}

export interface ConnectPlatformSettings {
  platformName: string;
  defaultGithubOrg: string;
  defaultContainerRegistry: string;
  defaultCicdProvider: 'GitHub Actions';
  openBaoBaseUrl: string;
  datadogIntegrationEnabled: boolean;
  datadogSite: string;
  auditRetentionDays: number;
  enforceToranaIdentity: boolean;
  karavanUrl: string;
}

export interface CreateConnectAppWizardPayload {
  name: string;
  appId: string;
  description: string;
  appType: ConnectAppType;
  runtimeVersion: string;
  camelVersion: string;
  javaVersion: string;
  runtimeProfile: ConnectApplication['runtimeProfile'];
  selectedComponents: CamelComponentType[];
  githubOrg: string;
  repositoryName: string;
  repositoryVisibility: 'Private' | 'Internal' | 'Public';
  defaultBranch: string;
  projectStructure: ConnectApplication['projectStructure'];
  toranaIdentityEnabled: boolean;
  serviceIdentity: string;
  oauthClientId: string;
  scopes: string[];
  permissions: string[];
  openBaoEnabled: boolean;
  secretNamespace: string;
  secretPaths: string[];
  structuredLogging: boolean;
  metricsEnabled: boolean;
  distributedTracing: boolean;
  openTelemetryEndpoint: string;
  datadogEnabled: boolean;
  healthCheckPath: string;
  cicdProvider: 'GitHub Actions';
  buildPipeline: string;
  testPipeline: string;
  containerRegistry: string;
  deploymentEnvironments: ConnectEnvironmentName[];
  deploymentStrategy: 'Rolling' | 'Blue/Green' | 'Canary';
  saveAsDraft: boolean;
}

export interface ConnectDashboardSummary {
  totalApps: number;
  runningApps: number;
  failedApps: number;
  pendingDeployments: number;
  activeRoutes: number;
  totalMessagesProcessed: number;
  applications: ConnectApplication[];
  recentActivity: ConnectActivityEvent[];
}
