import type {
  ConnectActivityEvent,
  ConnectApplication,
  ConnectComponentCatalogItem,
  ConnectConfigProperty,
  ConnectDashboardSummary,
  ConnectDeployment,
  ConnectEnvironmentName,
  ConnectEnvironmentRecord,
  ConnectMetricPoint,
  ConnectPipelineConfig,
  ConnectPipelineRun,
  ConnectPlatformSettings,
  ConnectRepository,
  ConnectRoute,
  ConnectRuntimeGlobalConfig,
  CreateConnectAppWizardPayload,
} from '@/src/connect/types/connect';

function buildMetricSeries(baseRequests: number, baseErrors: number, baseLatency: number): ConnectMetricPoint[] {
  const times = ['00:00', '02:00', '04:00', '06:00', '08:00', '10:00', '12:00', '14:00', '16:00', '18:00', '20:00', '22:00'];
  const multipliers = [0.65, 0.55, 0.5, 0.72, 1.08, 1.24, 1.32, 1.28, 1.18, 1.02, 0.85, 0.74];
  return times.map((time, idx) => {
    const m = multipliers[idx];
    const requests = Math.round(baseRequests * m);
    const errors = Math.max(0, Math.round(baseErrors * (idx === 6 ? 1.8 : m)));
    const avgLatencyMs = Math.round(baseLatency * (0.9 + (idx % 3) * 0.08));
    return {
      time,
      requests,
      errors,
      avgLatencyMs,
      throughputRps: Number((requests / 7200).toFixed(1)),
    };
  });
}

function formatNowTimestamp(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getUTCFullYear()}-${pad(now.getUTCMonth() + 1)}-${pad(now.getUTCDate())} ${pad(now.getUTCHours())}:${pad(now.getUTCMinutes())} UTC`;
}

let APPLICATIONS_STORE: ConnectApplication[] = [
  {
    id: 'app-policy-sync',
    appId: 'policy-sync-gw',
    name: 'PolicyCenter Sync Gateway',
    description: 'Real-time synchronization adapter between PolicyCenter events, Kafka topics, and downstream policy ledger stores.',
    appType: 'Event Processor',
    runtimeTechnology: 'Apache Camel / Spring Boot',
    camelVersion: '4.8.1',
    javaVersion: '21 LTS',
    runtimeProfile: 'High Throughput (4 vCPU / 8 GB)',
    currentVersion: '2.4.1',
    environment: 'Production',
    status: 'ACTIVE',
    health: 'HEALTHY',
    repositoryUrl: 'https://github.com/torana-integrations/policy-sync-gw',
    githubOrg: 'torana-integrations',
    repositoryName: 'policy-sync-gw',
    repositoryVisibility: 'Private',
    defaultBranch: 'main',
    projectStructure: 'Standard Maven',
    lastDeploymentAt: '2026-12-19 14:22 UTC',
    lastUpdatedAt: '2026-12-19 14:22 UTC',
    messagesProcessed24h: 1_482_940,
    errorRatePercent: 0.04,
    avgResponseMs: 38,
    throughputRps: 17.2,
    selectedComponents: ['REST', 'Kafka', 'Database', 'HTTP', 'Custom Processor'],
    properties: [
      {
        key: 'camel.main.name',
        value: 'policy-sync-gw',
        category: 'runtime',
        sensitive: false,
        description: 'Camel context application identifier',
      },
      {
        key: 'camel.springboot.routes-include-pattern',
        value: 'classpath:routes/*.yaml',
        category: 'runtime',
        sensitive: false,
        description: 'Location of YAML route definitions',
      },
      {
        key: 'policy.kafka.topic.events',
        value: 'gw.policy.lifecycle.v2',
        category: 'property',
        sensitive: false,
        description: 'Primary inbound PolicyCenter event topic',
        environmentOverrides: {
          Development: 'dev.gw.policy.lifecycle.v2',
          QA: 'qa.gw.policy.lifecycle.v2',
          UAT: 'uat.gw.policy.lifecycle.v2',
          Production: 'gw.policy.lifecycle.v2',
        },
      },
      {
        key: 'policy.ledger.endpoint',
        value: 'https://ledger.internal.torana.io/api/v2',
        category: 'endpoint',
        sensitive: false,
        description: 'Downstream policy ledger base URL',
        environmentOverrides: {
          Development: 'https://ledger.dev.torana.io/api/v2',
          QA: 'https://ledger.qa.torana.io/api/v2',
          UAT: 'https://ledger.uat.torana.io/api/v2',
          Production: 'https://ledger.internal.torana.io/api/v2',
        },
      },
      {
        key: 'SPRING_PROFILES_ACTIVE',
        value: 'prod,observability',
        category: 'env',
        sensitive: false,
        description: 'Active Spring Boot runtime profiles',
      },
      {
        key: 'DB_PASSWORD',
        value: 'openbao://connect-prod/policy-sync-gw/db#password',
        category: 'env',
        sensitive: true,
        description: 'Managed via OpenBao secret reference (never stored in plain text)',
      },
      {
        key: 'KAFKA_SASL_PASSWORD',
        value: 'openbao://connect-prod/policy-sync-gw/kafka#sasl_password',
        category: 'env',
        sensitive: true,
        description: 'Kafka broker authentication secret reference',
      },
    ],
    security: {
      toranaIdentityEnabled: true,
      connectionStatus: 'CONFIGURED',
      serviceIdentity: 'svc-policy-sync-gw',
      oauthClientId: 'torana-connect-policy-sync-prod',
      grantTypes: ['client_credentials'],
      scopes: ['policy:read', 'policy:write', 'events:publish'],
      permissions: ['connect.route.invoke', 'policy.ledger.sync'],
      tokenAlgorithm: 'RS256',
      tokenExpirySeconds: 900,
      openBaoEnabled: true,
      openBaoStatus: 'CONFIGURED',
      secretNamespace: 'connect-prod',
      secretPaths: [
        'secret/data/connect-prod/policy-sync-gw/db',
        'secret/data/connect-prod/policy-sync-gw/kafka',
        'secret/data/connect-prod/policy-sync-gw/oauth',
      ],
    },
    secretMappings: [
      {
        id: 'sec-ps-1',
        envKey: 'DB_PASSWORD',
        vaultPath: 'secret/data/connect-prod/policy-sync-gw/db',
        namespace: 'connect-prod',
        rotationIntervalDays: 30,
        lastRotatedAt: '2026-12-02 09:00 UTC',
        accessPolicy: 'policy-sync-gw-read',
        status: 'CONFIGURED',
      },
      {
        id: 'sec-ps-2',
        envKey: 'KAFKA_SASL_PASSWORD',
        vaultPath: 'secret/data/connect-prod/policy-sync-gw/kafka',
        namespace: 'connect-prod',
        rotationIntervalDays: 60,
        lastRotatedAt: '2026-11-18 06:30 UTC',
        accessPolicy: 'policy-sync-gw-read',
        status: 'CONFIGURED',
      },
      {
        id: 'sec-ps-3',
        envKey: 'TORANA_OAUTH_CLIENT_SECRET',
        vaultPath: 'secret/data/connect-prod/policy-sync-gw/oauth',
        namespace: 'connect-prod',
        rotationIntervalDays: 90,
        lastRotatedAt: '2026-10-14 11:15 UTC',
        accessPolicy: 'policy-sync-gw-read',
        status: 'CONFIGURED',
      },
    ],
    observability: {
      structuredLogging: true,
      metricsEnabled: true,
      distributedTracing: true,
      openTelemetryEndpoint: 'http://otel-collector.observability:4317',
      datadogEnabled: true,
      datadogServiceTag: 'torana-connect-policy-sync-gw',
      healthCheckPath: '/actuator/health',
      logLevel: 'INFO',
    },
    cicd: {
      provider: 'GitHub Actions',
      buildPipeline: '.github/workflows/build-policy-sync.yml',
      testPipeline: '.github/workflows/integration-tests.yml',
      containerRegistry: 'ghcr.io/torana-integrations',
      deploymentEnvironments: ['Development', 'QA', 'UAT', 'Production'],
      deploymentStrategy: 'Rolling',
    },
    metricsSeries: buildMetricSeries(124000, 48, 38),
  },
  {
    id: 'app-claims-intake',
    appId: 'claims-intake-api',
    name: 'Claims Intake Adapter',
    description: 'REST-to-SOAP facade translating partner FNOL submissions into ClaimCenter payloads with SFTP attachment staging.',
    appType: 'SOAP/REST Bridge',
    runtimeTechnology: 'Apache Camel / Spring Boot',
    camelVersion: '4.8.1',
    javaVersion: '21 LTS',
    runtimeProfile: 'Standard (2 vCPU / 4 GB)',
    currentVersion: '1.9.3',
    environment: 'Production',
    status: 'ACTIVE',
    health: 'HEALTHY',
    repositoryUrl: 'https://github.com/torana-integrations/claims-intake-api',
    githubOrg: 'torana-integrations',
    repositoryName: 'claims-intake-api',
    repositoryVisibility: 'Private',
    defaultBranch: 'main',
    projectStructure: 'Standard Maven',
    lastDeploymentAt: '2026-12-18 19:05 UTC',
    lastUpdatedAt: '2026-12-18 19:05 UTC',
    messagesProcessed24h: 642_180,
    errorRatePercent: 0.12,
    avgResponseMs: 64,
    throughputRps: 7.4,
    selectedComponents: ['REST', 'SOAP', 'SFTP', 'Custom Processor'],
    properties: [
      {
        key: 'claims.soap.targetUrl',
        value: 'https://claimcenter.internal.torana.io/ws/fnol',
        category: 'endpoint',
        sensitive: false,
        description: 'ClaimCenter SOAP FNOL ingestion endpoint',
        environmentOverrides: {
          Development: 'https://claimcenter.dev.torana.io/ws/fnol',
          QA: 'https://claimcenter.qa.torana.io/ws/fnol',
          UAT: 'https://claimcenter.uat.torana.io/ws/fnol',
          Production: 'https://claimcenter.internal.torana.io/ws/fnol',
        },
      },
      {
        key: 'claims.sftp.directory',
        value: '/inbound/fnol-attachments',
        category: 'property',
        sensitive: false,
        description: 'Remote staging directory for claim evidence files',
      },
      {
        key: 'SFTP_PRIVATE_KEY_REF',
        value: 'openbao://connect-prod/claims-intake-api/sftp#private_key',
        category: 'env',
        sensitive: true,
        description: 'OpenBao path holding SFTP authentication key',
      },
    ],
    security: {
      toranaIdentityEnabled: true,
      connectionStatus: 'CONFIGURED',
      serviceIdentity: 'svc-claims-intake-api',
      oauthClientId: 'torana-connect-claims-intake',
      grantTypes: ['client_credentials'],
      scopes: ['claims:create', 'claims:read', 'attachments:stage'],
      permissions: ['connect.route.invoke', 'claims.fnol.submit'],
      tokenAlgorithm: 'RS256',
      tokenExpirySeconds: 900,
      openBaoEnabled: true,
      openBaoStatus: 'CONFIGURED',
      secretNamespace: 'connect-prod',
      secretPaths: [
        'secret/data/connect-prod/claims-intake-api/sftp',
        'secret/data/connect-prod/claims-intake-api/oauth',
      ],
    },
    secretMappings: [
      {
        id: 'sec-ci-1',
        envKey: 'SFTP_PRIVATE_KEY_REF',
        vaultPath: 'secret/data/connect-prod/claims-intake-api/sftp',
        namespace: 'connect-prod',
        rotationIntervalDays: 90,
        lastRotatedAt: '2026-11-01 04:00 UTC',
        accessPolicy: 'claims-intake-read',
        status: 'CONFIGURED',
      },
    ],
    observability: {
      structuredLogging: true,
      metricsEnabled: true,
      distributedTracing: true,
      openTelemetryEndpoint: 'http://otel-collector.observability:4317',
      datadogEnabled: true,
      datadogServiceTag: 'torana-connect-claims-intake-api',
      healthCheckPath: '/actuator/health',
      logLevel: 'INFO',
    },
    cicd: {
      provider: 'GitHub Actions',
      buildPipeline: '.github/workflows/build.yml',
      testPipeline: '.github/workflows/verify.yml',
      containerRegistry: 'ghcr.io/torana-integrations',
      deploymentEnvironments: ['Development', 'QA', 'UAT', 'Production'],
      deploymentStrategy: 'Blue/Green',
    },
    metricsSeries: buildMetricSeries(54000, 65, 64),
  },
  {
    id: 'app-billing-ledger',
    appId: 'billing-ledger-bridge',
    name: 'Billing Ledger Bridge',
    description: 'JMS message bridge reconciling BillingCenter invoices and payment acknowledgements into ERP database tables.',
    appType: 'Event Processor',
    runtimeTechnology: 'Apache Camel / Spring Boot',
    camelVersion: '4.7.0',
    javaVersion: '21 LTS',
    runtimeProfile: 'Standard (2 vCPU / 4 GB)',
    currentVersion: '3.1.0',
    environment: 'QA',
    status: 'ACTIVE',
    health: 'DEGRADED',
    repositoryUrl: 'https://github.com/torana-integrations/billing-ledger-bridge',
    githubOrg: 'torana-integrations',
    repositoryName: 'billing-ledger-bridge',
    repositoryVisibility: 'Internal',
    defaultBranch: 'main',
    projectStructure: 'Multi-Module Maven',
    lastDeploymentAt: '2026-12-17 11:40 UTC',
    lastUpdatedAt: '2026-12-19 07:10 UTC',
    messagesProcessed24h: 294_510,
    errorRatePercent: 1.42,
    avgResponseMs: 112,
    throughputRps: 3.4,
    selectedComponents: ['JMS', 'Database', 'HTTP', 'Custom Processor'],
    properties: [
      {
        key: 'billing.jms.queue',
        value: 'billing.invoices.outbound',
        category: 'property',
        sensitive: false,
        description: 'Outbound JMS queue for BillingCenter events',
      },
      {
        key: 'billing.retry.maxAttempts',
        value: '3',
        category: 'runtime',
        sensitive: false,
        description: 'Maximum redelivery attempts before dead-letter queue',
      },
      {
        key: 'ERP_DB_PASSWORD',
        value: 'openbao://connect-qa/billing-ledger-bridge/erp#password',
        category: 'env',
        sensitive: true,
        description: 'ERP database password reference',
      },
    ],
    security: {
      toranaIdentityEnabled: true,
      connectionStatus: 'CONFIGURED',
      serviceIdentity: 'svc-billing-ledger-bridge',
      oauthClientId: 'torana-connect-billing-bridge',
      grantTypes: ['client_credentials'],
      scopes: ['billing:read', 'ledger:post'],
      permissions: ['connect.route.invoke', 'erp.ledger.write'],
      tokenAlgorithm: 'RS256',
      tokenExpirySeconds: 1800,
      openBaoEnabled: true,
      openBaoStatus: 'CONFIGURED',
      secretNamespace: 'connect-qa',
      secretPaths: ['secret/data/connect-qa/billing-ledger-bridge/erp'],
    },
    secretMappings: [
      {
        id: 'sec-bl-1',
        envKey: 'ERP_DB_PASSWORD',
        vaultPath: 'secret/data/connect-qa/billing-ledger-bridge/erp',
        namespace: 'connect-qa',
        rotationIntervalDays: 45,
        lastRotatedAt: '2026-11-28 08:15 UTC',
        accessPolicy: 'billing-bridge-read',
        status: 'CONFIGURED',
      },
    ],
    observability: {
      structuredLogging: true,
      metricsEnabled: true,
      distributedTracing: true,
      openTelemetryEndpoint: 'http://otel-collector.qa:4317',
      datadogEnabled: true,
      datadogServiceTag: 'torana-connect-billing-ledger-bridge',
      healthCheckPath: '/actuator/health',
      logLevel: 'DEBUG',
    },
    cicd: {
      provider: 'GitHub Actions',
      buildPipeline: '.github/workflows/build.yml',
      testPipeline: '.github/workflows/integration-tests.yml',
      containerRegistry: 'ghcr.io/torana-integrations',
      deploymentEnvironments: ['Development', 'QA', 'UAT'],
      deploymentStrategy: 'Rolling',
    },
    metricsSeries: buildMetricSeries(24500, 340, 112),
  },
  {
    id: 'app-underwriting',
    appId: 'underwriting-rules-svc',
    name: 'Underwriting Enrichment',
    description: 'REST orchestration service enriching underwriting submissions with third-party risk feeds and publishing Kafka alerts.',
    appType: 'API Gateway',
    runtimeTechnology: 'Apache Camel / Spring Boot',
    camelVersion: '4.8.1',
    javaVersion: '21 LTS',
    runtimeProfile: 'Standard (2 vCPU / 4 GB)',
    currentVersion: '1.2.0',
    environment: 'UAT',
    status: 'FAILED',
    health: 'DOWN',
    repositoryUrl: 'https://github.com/torana-integrations/underwriting-rules-svc',
    githubOrg: 'torana-integrations',
    repositoryName: 'underwriting-rules-svc',
    repositoryVisibility: 'Private',
    defaultBranch: 'release/1.2',
    projectStructure: 'Gradle Kotlin DSL',
    lastDeploymentAt: '2026-12-19 09:48 UTC',
    lastUpdatedAt: '2026-12-19 09:52 UTC',
    messagesProcessed24h: 82_410,
    errorRatePercent: 8.65,
    avgResponseMs: 318,
    throughputRps: 0.9,
    selectedComponents: ['REST', 'HTTP', 'Kafka', 'Custom Processor'],
    properties: [
      {
        key: 'risk.vendor.baseUrl',
        value: 'https://sandbox.risk-provider.example/v3',
        category: 'endpoint',
        sensitive: false,
        description: 'External risk scoring API endpoint',
      },
      {
        key: 'RISK_API_KEY',
        value: 'openbao://connect-uat/underwriting-rules-svc/risk#api_key',
        category: 'env',
        sensitive: true,
        description: 'External vendor API key managed in OpenBao',
      },
    ],
    security: {
      toranaIdentityEnabled: true,
      connectionStatus: 'NEEDS_SETUP',
      serviceIdentity: 'svc-underwriting-rules',
      oauthClientId: 'torana-connect-underwriting-uat',
      grantTypes: ['client_credentials'],
      scopes: ['underwriting:read', 'risk:score'],
      permissions: ['connect.route.invoke'],
      tokenAlgorithm: 'RS256',
      tokenExpirySeconds: 600,
      openBaoEnabled: true,
      openBaoStatus: 'NEEDS_SETUP',
      secretNamespace: 'connect-uat',
      secretPaths: ['secret/data/connect-uat/underwriting-rules-svc/risk'],
    },
    secretMappings: [
      {
        id: 'sec-uw-1',
        envKey: 'RISK_API_KEY',
        vaultPath: 'secret/data/connect-uat/underwriting-rules-svc/risk',
        namespace: 'connect-uat',
        rotationIntervalDays: 30,
        lastRotatedAt: '2026-09-20 10:00 UTC',
        accessPolicy: 'underwriting-read',
        status: 'PENDING',
      },
    ],
    observability: {
      structuredLogging: true,
      metricsEnabled: true,
      distributedTracing: false,
      openTelemetryEndpoint: 'http://otel-collector.uat:4317',
      datadogEnabled: true,
      datadogServiceTag: 'torana-connect-underwriting-rules',
      healthCheckPath: '/actuator/health',
      logLevel: 'DEBUG',
    },
    cicd: {
      provider: 'GitHub Actions',
      buildPipeline: '.github/workflows/ci.yml',
      testPipeline: '.github/workflows/uat-smoke.yml',
      containerRegistry: 'ghcr.io/torana-integrations',
      deploymentEnvironments: ['Development', 'QA', 'UAT', 'Production'],
      deploymentStrategy: 'Canary',
    },
    metricsSeries: buildMetricSeries(6800, 580, 318),
  },
  {
    id: 'app-doc-archive',
    appId: 'document-archive-flow',
    name: 'Document Archive Flow',
    description: 'Scheduled batch processor moving signed policy PDFs from local ingress shares to encrypted SFTP archive vaults.',
    appType: 'Batch Integration',
    runtimeTechnology: 'Apache Camel / Spring Boot',
    camelVersion: '4.6.2',
    javaVersion: '17 LTS',
    runtimeProfile: 'Compact (1 vCPU / 2 GB)',
    currentVersion: '0.4.0-draft',
    environment: 'Development',
    status: 'DRAFT',
    health: 'PENDING',
    repositoryUrl: 'https://github.com/torana-integrations/document-archive-flow',
    githubOrg: 'torana-integrations',
    repositoryName: 'document-archive-flow',
    repositoryVisibility: 'Private',
    defaultBranch: 'main',
    projectStructure: 'Standard Maven',
    lastDeploymentAt: null,
    lastUpdatedAt: '2026-12-16 16:30 UTC',
    messagesProcessed24h: 0,
    errorRatePercent: 0,
    avgResponseMs: 0,
    throughputRps: 0,
    selectedComponents: ['File', 'SFTP'],
    properties: [
      {
        key: 'archive.file.inputDir',
        value: '/data/ingress/signed-docs',
        category: 'property',
        sensitive: false,
        description: 'Watched filesystem path for signed documents',
      },
    ],
    security: {
      toranaIdentityEnabled: false,
      connectionStatus: 'DISABLED',
      serviceIdentity: 'svc-doc-archive-dev',
      oauthClientId: 'pending-provisioning',
      grantTypes: ['client_credentials'],
      scopes: ['documents:archive'],
      permissions: [],
      tokenAlgorithm: 'RS256',
      tokenExpirySeconds: 900,
      openBaoEnabled: true,
      openBaoStatus: 'NEEDS_SETUP',
      secretNamespace: 'connect-dev',
      secretPaths: ['secret/data/connect-dev/document-archive-flow/sftp'],
    },
    secretMappings: [],
    observability: {
      structuredLogging: true,
      metricsEnabled: true,
      distributedTracing: false,
      openTelemetryEndpoint: 'http://otel-collector.dev:4317',
      datadogEnabled: false,
      datadogServiceTag: 'torana-connect-doc-archive',
      healthCheckPath: '/actuator/health',
      logLevel: 'INFO',
    },
    cicd: {
      provider: 'GitHub Actions',
      buildPipeline: '.github/workflows/build.yml',
      testPipeline: '.github/workflows/test.yml',
      containerRegistry: 'ghcr.io/torana-integrations',
      deploymentEnvironments: ['Development', 'QA'],
      deploymentStrategy: 'Rolling',
    },
    metricsSeries: buildMetricSeries(0, 0, 0),
  },
  {
    id: 'app-legacy-edi',
    appId: 'legacy-edi-gateway',
    name: 'Legacy EDI Gateway',
    description: 'Deprecated X12 EDI batch translator replaced by PolicyCenter Sync Gateway v2.',
    appType: 'EDI / File Adapter',
    runtimeTechnology: 'Apache Camel / Spring Boot',
    camelVersion: '4.4.0',
    javaVersion: '17 LTS',
    runtimeProfile: 'Compact (1 vCPU / 2 GB)',
    currentVersion: '1.1.8',
    environment: 'Production',
    status: 'ARCHIVED',
    health: 'PENDING',
    repositoryUrl: 'https://github.com/torana-integrations/legacy-edi-gateway',
    githubOrg: 'torana-integrations',
    repositoryName: 'legacy-edi-gateway',
    repositoryVisibility: 'Internal',
    defaultBranch: 'main',
    projectStructure: 'Standard Maven',
    lastDeploymentAt: '2026-08-12 08:00 UTC',
    lastUpdatedAt: '2026-10-30 12:15 UTC',
    messagesProcessed24h: 0,
    errorRatePercent: 0,
    avgResponseMs: 0,
    throughputRps: 0,
    selectedComponents: ['SOAP', 'File'],
    properties: [],
    security: {
      toranaIdentityEnabled: false,
      connectionStatus: 'DISABLED',
      serviceIdentity: 'svc-legacy-edi',
      oauthClientId: 'retired-client',
      grantTypes: [],
      scopes: [],
      permissions: [],
      tokenAlgorithm: 'RS256',
      tokenExpirySeconds: 900,
      openBaoEnabled: false,
      openBaoStatus: 'DISABLED',
      secretNamespace: 'connect-archive',
      secretPaths: [],
    },
    secretMappings: [],
    observability: {
      structuredLogging: false,
      metricsEnabled: false,
      distributedTracing: false,
      openTelemetryEndpoint: '',
      datadogEnabled: false,
      datadogServiceTag: 'torana-connect-legacy-edi',
      healthCheckPath: '/actuator/health',
      logLevel: 'WARN',
    },
    cicd: {
      provider: 'GitHub Actions',
      buildPipeline: '.github/workflows/build.yml',
      testPipeline: '.github/workflows/test.yml',
      containerRegistry: 'ghcr.io/torana-integrations',
      deploymentEnvironments: ['Production'],
      deploymentStrategy: 'Rolling',
    },
    metricsSeries: buildMetricSeries(0, 0, 0),
  },
];

let ROUTES_STORE: ConnectRoute[] = [
  {
    id: 'route-policy-bind',
    appId: 'app-policy-sync',
    name: 'policy-bind-sync',
    description: 'Consumes PolicyBind events from Kafka, validates schema, transforms to canonical DTO, and posts to Ledger API.',
    sourceEndpoint: 'kafka:gw.policy.lifecycle.v2?groupId=policy-sync-gw',
    destinationEndpoint: 'https://ledger.internal.torana.io/api/v2/policies',
    status: 'ACTIVE',
    lastExecutedAt: '2026-12-20 08:11 UTC',
    messagesProcessed: 984_120,
    errorCount: 382,
    avgLatencyMs: 36,
    steps: [
      { id: 's1', label: 'Consume Kafka Event', kind: 'source', component: 'Kafka', detail: 'Topic: gw.policy.lifecycle.v2' },
      { id: 's2', label: 'Validate JSON Schema', kind: 'validate', component: 'Custom Processor', detail: 'PolicyBindEvent v2 schema' },
      { id: 's3', label: 'Enrich Account Data', kind: 'enrich', component: 'Database', detail: 'SELECT tier, region FROM accounts' },
      { id: 's4', label: 'Transform Payload', kind: 'transform', component: 'Custom Processor', detail: 'Map to CanonicalPolicyDTO' },
      { id: 's5', label: 'POST Policy Ledger', kind: 'sink', component: 'HTTP', detail: 'Bearer JWT via Torana Identity' },
    ],
    dslYaml: `- route:
    id: policy-bind-sync
    from:
      uri: "kafka:gw.policy.lifecycle.v2"
      parameters:
        groupId: policy-sync-gw
        autoOffsetReset: earliest
    steps:
      - bean:
          ref: policyEventValidator
          method: validate
      - to: "sql:SELECT tier, region FROM accounts WHERE acct_id = :#accountId"
      - process:
          ref: canonicalPolicyMapper
      - setHeader:
          name: Authorization
          simple: "Bearer \${bean:toranaTokenProvider.getToken}"
      - to: "https://ledger.internal.torana.io/api/v2/policies"`,
  },
  {
    id: 'route-policy-dlq',
    appId: 'app-policy-sync',
    name: 'policy-retry-dlq',
    description: 'Handles failed policy sync exchanges with exponential backoff and persists exhausted events to audit database.',
    sourceEndpoint: 'direct:policy-dead-letter',
    destinationEndpoint: 'jdbc:dataSource?table=integration_dlq',
    status: 'ACTIVE',
    lastExecutedAt: '2026-12-20 07:45 UTC',
    messagesProcessed: 498_820,
    errorCount: 19,
    avgLatencyMs: 42,
    steps: [
      { id: 'd1', label: 'Dead Letter Channel', kind: 'source', component: 'Custom Processor', detail: 'direct:policy-dead-letter' },
      { id: 'd2', label: 'Attach Error Metadata', kind: 'transform', component: 'Custom Processor', detail: 'Extract correlationId & stack' },
      { id: 'd3', label: 'Persist DLQ Record', kind: 'sink', component: 'Database', detail: 'INSERT INTO integration_dlq' },
    ],
    dslYaml: `- route:
    id: policy-retry-dlq
    from:
      uri: "direct:policy-dead-letter"
    steps:
      - process:
          ref: dlqHeaderEnricher
      - to: "jdbc:dataSource?useHeadersAsParameters=true"`,
  },
  {
    id: 'route-claims-fnol',
    appId: 'app-claims-intake',
    name: 'fnol-rest-to-soap',
    description: 'Exposes REST FNOL endpoint, validates OAuth2 scope, invokes ClaimCenter SOAP service, and stages attachments via SFTP.',
    sourceEndpoint: 'rest:post:/api/v1/fnol',
    destinationEndpoint: 'cxf:bean:claimCenterFnolPort',
    status: 'ACTIVE',
    lastExecutedAt: '2026-12-20 08:09 UTC',
    messagesProcessed: 642_180,
    errorCount: 770,
    avgLatencyMs: 64,
    steps: [
      { id: 'c1', label: 'REST POST /fnol', kind: 'source', component: 'REST', detail: 'Torana JWT scope: claims:create' },
      { id: 'c2', label: 'Map FNOL to SOAP', kind: 'transform', component: 'Custom Processor', detail: 'Jackson -> JAXB envelope' },
      { id: 'c3', label: 'Stage Attachments', kind: 'enrich', component: 'SFTP', detail: 'Upload to /inbound/fnol-attachments' },
      { id: 'c4', label: 'Invoke ClaimCenter', kind: 'sink', component: 'SOAP', detail: 'CXF endpoint fnolPort' },
    ],
    dslYaml: `- route:
    id: fnol-rest-to-soap
    from:
      uri: "rest:post:/api/v1/fnol"
    steps:
      - bean:
          ref: fnolToSoapConverter
      - to: "sftp://files.internal.torana.io/inbound/fnol-attachments"
      - to: "cxf:bean:claimCenterFnolPort"`,
  },
  {
    id: 'route-billing-invoice',
    appId: 'app-billing-ledger',
    name: 'billing-invoice-reconcile',
    description: 'Listens to BillingCenter JMS queue and posts journal entries into ERP ledger database.',
    sourceEndpoint: 'jms:queue:billing.invoices.outbound',
    destinationEndpoint: 'sql:INSERT INTO erp_journal_entries',
    status: 'DEGRADED',
    lastExecutedAt: '2026-12-20 08:04 UTC',
    messagesProcessed: 294_510,
    errorCount: 4180,
    avgLatencyMs: 112,
    steps: [
      { id: 'b1', label: 'JMS Queue Consumer', kind: 'source', component: 'JMS', detail: 'billing.invoices.outbound' },
      { id: 'b2', label: 'Normalize Currency', kind: 'transform', component: 'Custom Processor', detail: 'ISO-4217 rounding rules' },
      { id: 'b3', label: 'ERP Journal Insert', kind: 'sink', component: 'Database', detail: 'Batch size 25 rows' },
    ],
    dslYaml: `- route:
    id: billing-invoice-reconcile
    from:
      uri: "jms:queue:billing.invoices.outbound"
    steps:
      - bean:
          ref: currencyNormalizer
      - to: "sql:INSERT INTO erp_journal_entries VALUES (:#invId, :#amount, :#currency)"`,
  },
  {
    id: 'route-underwriting-risk',
    appId: 'app-underwriting',
    name: 'underwriting-risk-enrich',
    description: 'Calls external risk feed API and publishes risk decision events to Kafka.',
    sourceEndpoint: 'rest:post:/api/v1/risk-check',
    destinationEndpoint: 'kafka:underwriting.risk.decisions',
    status: 'DEGRADED',
    lastExecutedAt: '2026-12-19 09:50 UTC',
    messagesProcessed: 82_410,
    errorCount: 7128,
    avgLatencyMs: 318,
    steps: [
      { id: 'u1', label: 'REST Risk Request', kind: 'source', component: 'REST', detail: '/api/v1/risk-check' },
      { id: 'u2', label: 'External Risk Vendor', kind: 'enrich', component: 'HTTP', detail: 'Timeout 5000ms (401 errors)' },
      { id: 'u3', label: 'Publish Risk Event', kind: 'sink', component: 'Kafka', detail: 'underwriting.risk.decisions' },
    ],
    dslYaml: `- route:
    id: underwriting-risk-enrich
    from:
      uri: "rest:post:/api/v1/risk-check"
    steps:
      - to: "https://sandbox.risk-provider.example/v3/score"
      - to: "kafka:underwriting.risk.decisions"`,
  },
];

const COMPONENT_CATALOG: ConnectComponentCatalogItem[] = [
  {
    id: 'cmp-rest',
    name: 'REST',
    camelArtifact: 'camel-rest-starter',
    version: '4.8.1',
    category: 'API & HTTP',
    description: 'Exposes OpenAPI-documented REST endpoints backed by Spring MVC or Netty HTTP.',
    protocol: 'HTTP/1.1, HTTP/2',
    defaultConfig: { bindingMode: 'json', enableCORS: 'false', apiDocsPath: '/openapi.json' },
    usageNotes: 'Always pair with Torana Identity JWT filter for protected endpoints.',
    usedByApps: ['PolicyCenter Sync Gateway', 'Claims Intake Adapter', 'Underwriting Enrichment'],
  },
  {
    id: 'cmp-soap',
    name: 'SOAP',
    camelArtifact: 'camel-cxf-soap-starter',
    version: '4.8.1',
    category: 'API & HTTP',
    description: 'Apache CXF connector for enterprise WSDL/SOAP 1.1 and 1.2 services.',
    protocol: 'SOAP / XML',
    defaultConfig: { dataFormat: 'POJO', wsdlValidation: 'true', timeoutMs: '15000' },
    usageNotes: 'Use for Guidewire SuiteSOAP or legacy carrier web service integrations.',
    usedByApps: ['Claims Intake Adapter', 'Legacy EDI Gateway'],
  },
  {
    id: 'cmp-kafka',
    name: 'Kafka',
    camelArtifact: 'camel-kafka-starter',
    version: '4.8.1',
    category: 'Messaging',
    description: 'High-throughput event streaming producer and consumer for Apache Kafka.',
    protocol: 'Kafka Binary (SASL_SSL)',
    defaultConfig: { autoOffsetReset: 'earliest', acks: 'all', enableIdempotence: 'true' },
    usageNotes: 'Store SASL credentials exclusively in OpenBao secret references.',
    usedByApps: ['PolicyCenter Sync Gateway', 'Underwriting Enrichment'],
  },
  {
    id: 'cmp-jms',
    name: 'JMS',
    camelArtifact: 'camel-jms-starter',
    version: '4.8.1',
    category: 'Messaging',
    description: 'Transactional queue and topic messaging for ActiveMQ, Artemis, and IBM MQ.',
    protocol: 'AMQP / OpenWire / MQ',
    defaultConfig: { concurrentConsumers: '4', transacted: 'true', acknowledgementMode: 'AUTO_ACKNOWLEDGE' },
    usageNotes: 'Configure dead-letter queue handling for poison messages.',
    usedByApps: ['Billing Ledger Bridge'],
  },
  {
    id: 'cmp-db',
    name: 'Database',
    camelArtifact: 'camel-sql-starter',
    version: '4.8.1',
    category: 'Data',
    description: 'JDBC/SQL connector for PostgreSQL, Oracle, and SQL Server lookups and writes.',
    protocol: 'JDBC',
    defaultConfig: { poolSize: '10', useHeadersAsParameters: 'true', statementTimeout: '30s' },
    usageNotes: 'Reference database passwords through OpenBao vault paths.',
    usedByApps: ['PolicyCenter Sync Gateway', 'Billing Ledger Bridge'],
  },
  {
    id: 'cmp-sftp',
    name: 'SFTP',
    camelArtifact: 'camel-ftp-starter',
    version: '4.8.1',
    category: 'Storage & Files',
    description: 'SSH File Transfer Protocol connector supporting key-based authentication and polling.',
    protocol: 'SFTP / SSH',
    defaultConfig: { passiveMode: 'true', reconnectDelay: '5000', move: '.processed' },
    usageNotes: 'Use SSH private keys injected from OpenBao rather than passwords.',
    usedByApps: ['Claims Intake Adapter', 'Document Archive Flow'],
  },
  {
    id: 'cmp-http',
    name: 'HTTP',
    camelArtifact: 'camel-http-starter',
    version: '4.8.1',
    category: 'API & HTTP',
    description: 'Outbound HTTP client with connection pooling, mTLS, and circuit breaker hooks.',
    protocol: 'HTTPS',
    defaultConfig: { connectTimeout: '5000', socketTimeout: '15000', connectionsPerRoute: '20' },
    usageNotes: 'Attach Torana OAuth2 client credentials header via reusable token bean.',
    usedByApps: ['PolicyCenter Sync Gateway', 'Billing Ledger Bridge', 'Underwriting Enrichment'],
  },
  {
    id: 'cmp-file',
    name: 'File',
    camelArtifact: 'camel-file-starter',
    version: '4.8.1',
    category: 'Storage & Files',
    description: 'Local and mounted volume file consumer/producer for batch document workflows.',
    protocol: 'POSIX FS',
    defaultConfig: { noop: 'false', readLock: 'changed', charset: 'UTF-8' },
    usageNotes: 'Enable idempotent repository tracking for clustered deployments.',
    usedByApps: ['Document Archive Flow', 'Legacy EDI Gateway'],
  },
  {
    id: 'cmp-proc',
    name: 'Custom Processor',
    camelArtifact: 'torana-camel-processors',
    version: '1.4.0',
    category: 'Processing',
    description: 'Reusable Java beans and processors for schema validation, mapping, and error enrichment.',
    protocol: 'In-VM',
    defaultConfig: { strictSchemaCheck: 'true', propagateCorrelationId: 'true' },
    usageNotes: 'Prefer stateless, thread-safe beans registered in Spring context.',
    usedByApps: ['PolicyCenter Sync Gateway', 'Claims Intake Adapter', 'Billing Ledger Bridge', 'Underwriting Enrichment'],
  },
];

let DEPLOYMENTS_STORE: ConnectDeployment[] = [
  {
    id: 'dep-1042',
    appId: 'app-policy-sync',
    appName: 'PolicyCenter Sync Gateway',
    version: '2.4.1',
    environment: 'Production',
    buildNumber: '#418',
    status: 'SUCCESS',
    initiatedBy: 'tamjit.das@gmail.com',
    deployedAt: '2026-12-19 14:22 UTC',
    durationSeconds: 142,
    strategy: 'Rolling',
    commitSha: 'a94f21c',
    notes: 'Updated Kafka consumer retry backoff to 5s exponential cap.',
  },
  {
    id: 'dep-1041',
    appId: 'app-underwriting',
    appName: 'Underwriting Enrichment',
    version: '1.2.0',
    environment: 'UAT',
    buildNumber: '#209',
    status: 'FAILURE',
    initiatedBy: 'k.patel@torana.io',
    deployedAt: '2026-12-19 09:48 UTC',
    durationSeconds: 98,
    strategy: 'Canary',
    commitSha: 'f03b8d1',
    notes: 'Post-deploy health probe failed: OpenBao secret RISK_API_KEY missing in connect-uat.',
  },
  {
    id: 'dep-1040',
    appId: 'app-claims-intake',
    appName: 'Claims Intake Adapter',
    version: '1.9.3',
    environment: 'Production',
    buildNumber: '#312',
    status: 'SUCCESS',
    initiatedBy: 'a.sharma@torana.io',
    deployedAt: '2026-12-18 19:05 UTC',
    durationSeconds: 175,
    strategy: 'Blue/Green',
    commitSha: '7c2e410',
    notes: 'Switched green slot after smoke tests passed 100%.',
  },
  {
    id: 'dep-1039',
    appId: 'app-billing-ledger',
    appName: 'Billing Ledger Bridge',
    version: '3.1.1-rc1',
    environment: 'QA',
    buildNumber: '#187',
    status: 'PENDING',
    initiatedBy: 'operator@torana.io',
    deployedAt: '2026-12-20 08:02 UTC',
    durationSeconds: 0,
    strategy: 'Rolling',
    commitSha: 'e12d99a',
    notes: 'Awaiting QA environment database migration verification.',
  },
  {
    id: 'dep-1038',
    appId: 'app-policy-sync',
    appName: 'PolicyCenter Sync Gateway',
    version: '2.4.0',
    environment: 'UAT',
    buildNumber: '#415',
    status: 'SUCCESS',
    initiatedBy: 'a.sharma@torana.io',
    deployedAt: '2026-12-17 16:14 UTC',
    durationSeconds: 138,
    strategy: 'Rolling',
    commitSha: '61aa42f',
    notes: 'Pre-production soak test deployment.',
  },
  {
    id: 'dep-1037',
    appId: 'app-billing-ledger',
    appName: 'Billing Ledger Bridge',
    version: '3.1.0',
    environment: 'QA',
    buildNumber: '#184',
    status: 'SUCCESS',
    initiatedBy: 'k.patel@torana.io',
    deployedAt: '2026-12-17 11:40 UTC',
    durationSeconds: 121,
    strategy: 'Rolling',
    commitSha: '3b9c871',
    notes: 'Initial Camel 4.7.0 upgrade deployment.',
  },
];

let REPOSITORIES_STORE: ConnectRepository[] = [
  {
    id: 'repo-1',
    name: 'policy-sync-gw',
    organization: 'torana-integrations',
    url: 'https://github.com/torana-integrations/policy-sync-gw',
    visibility: 'Private',
    defaultBranch: 'main',
    lastCommitSha: 'a94f21c',
    lastCommitMessage: 'Tune Kafka consumer backoff & add DLQ headers',
    lastCommitAt: '2026-12-19 14:12 UTC',
    syncStatus: 'SYNCED',
    connectedAppId: 'app-policy-sync',
    connectedAppName: 'PolicyCenter Sync Gateway',
  },
  {
    id: 'repo-2',
    name: 'claims-intake-api',
    organization: 'torana-integrations',
    url: 'https://github.com/torana-integrations/claims-intake-api',
    visibility: 'Private',
    defaultBranch: 'main',
    lastCommitSha: '7c2e410',
    lastCommitMessage: 'Add MIME type check for SFTP FNOL attachments',
    lastCommitAt: '2026-12-18 18:40 UTC',
    syncStatus: 'SYNCED',
    connectedAppId: 'app-claims-intake',
    connectedAppName: 'Claims Intake Adapter',
  },
  {
    id: 'repo-3',
    name: 'billing-ledger-bridge',
    organization: 'torana-integrations',
    url: 'https://github.com/torana-integrations/billing-ledger-bridge',
    visibility: 'Internal',
    defaultBranch: 'main',
    lastCommitSha: 'e12d99a',
    lastCommitMessage: 'Prepare 3.1.1-rc1 batch insert tuning',
    lastCommitAt: '2026-12-20 07:55 UTC',
    syncStatus: 'OUT_OF_SYNC',
    connectedAppId: 'app-billing-ledger',
    connectedAppName: 'Billing Ledger Bridge',
  },
  {
    id: 'repo-4',
    name: 'underwriting-rules-svc',
    organization: 'torana-integrations',
    url: 'https://github.com/torana-integrations/underwriting-rules-svc',
    visibility: 'Private',
    defaultBranch: 'release/1.2',
    lastCommitSha: 'f03b8d1',
    lastCommitMessage: 'Switch risk vendor endpoint to v3 contract',
    lastCommitAt: '2026-12-19 09:30 UTC',
    syncStatus: 'ERROR',
    connectedAppId: 'app-underwriting',
    connectedAppName: 'Underwriting Enrichment',
  },
  {
    id: 'repo-5',
    name: 'document-archive-flow',
    organization: 'torana-integrations',
    url: 'https://github.com/torana-integrations/document-archive-flow',
    visibility: 'Private',
    defaultBranch: 'main',
    lastCommitSha: '9d42a11',
    lastCommitMessage: 'Scaffold Camel 4.6.2 Maven project',
    lastCommitAt: '2026-12-16 16:30 UTC',
    syncStatus: 'PENDING',
    connectedAppId: 'app-doc-archive',
    connectedAppName: 'Document Archive Flow',
  },
];

function createStandardStages(
  failedAtIndex?: number,
  runningAtIndex?: number
): ConnectPipelineRun['stages'] {
  const names = [
    'Source checkout',
    'Build',
    'Unit tests',
    'Integration tests',
    'Security scanning',
    'Container image creation',
    'Container registry publication',
    'Deployment',
    'Post-deployment health verification',
  ];
  const durations = [8, 42, 31, 64, 29, 38, 22, 46, 18];
  return names.map((name, idx) => {
    const order = idx + 1;
    let status: ConnectPipelineRun['stages'][number]['status'] = 'SUCCESS';
    let logs = [`[${name}] Starting stage...`, `[${name}] Completed cleanly in ${durations[idx]}s.`];
    if (failedAtIndex !== undefined) {
      if (idx === failedAtIndex) {
        status = 'FAILURE';
        logs = [
          `[${name}] Starting stage...`,
          `[ERROR] Probe /actuator/health returned HTTP 503 DOWN (missing OpenBao secret key).`,
          `[${name}] Exiting with status code 1.`,
        ];
      } else if (idx > failedAtIndex) {
        status = 'SKIPPED';
        logs = [`[${name}] Skipped due to earlier stage failure.`];
      }
    } else if (runningAtIndex !== undefined) {
      if (idx === runningAtIndex) {
        status = 'RUNNING';
        logs = [`[${name}] Executing in runner ubuntu-latest...`, `[${name}] Streaming output...`];
      } else if (idx > runningAtIndex) {
        status = 'QUEUED';
        logs = [`[${name}] Waiting for preceding stage.`];
      }
    }
    return {
      order,
      name,
      status,
      durationSeconds: status === 'SKIPPED' || status === 'QUEUED' ? 0 : durations[idx],
      logs,
    };
  });
}

let PIPELINE_RUNS_STORE: ConnectPipelineRun[] = [
  {
    id: 'run-418',
    pipelineName: 'build-policy-sync.yml',
    provider: 'GitHub Actions',
    appId: 'app-policy-sync',
    appName: 'PolicyCenter Sync Gateway',
    buildNumber: '#418',
    branch: 'main',
    commitSha: 'a94f21c',
    triggeredBy: 'tamjit.das@gmail.com',
    status: 'SUCCESS',
    startedAt: '2026-12-19 14:17 UTC',
    totalDurationSeconds: 298,
    stages: createStandardStages(),
  },
  {
    id: 'run-209',
    pipelineName: 'ci.yml',
    provider: 'GitHub Actions',
    appId: 'app-underwriting',
    appName: 'Underwriting Enrichment',
    buildNumber: '#209',
    branch: 'release/1.2',
    commitSha: 'f03b8d1',
    triggeredBy: 'k.patel@torana.io',
    status: 'FAILURE',
    startedAt: '2026-12-19 09:44 UTC',
    totalDurationSeconds: 248,
    stages: createStandardStages(8),
  },
  {
    id: 'run-187',
    pipelineName: 'build.yml',
    provider: 'GitHub Actions',
    appId: 'app-billing-ledger',
    appName: 'Billing Ledger Bridge',
    buildNumber: '#187',
    branch: 'main',
    commitSha: 'e12d99a',
    triggeredBy: 'operator@torana.io',
    status: 'RUNNING',
    startedAt: '2026-12-20 08:01 UTC',
    totalDurationSeconds: 184,
    stages: createStandardStages(undefined, 5),
  },
  {
    id: 'run-312',
    pipelineName: 'build.yml',
    provider: 'GitHub Actions',
    appId: 'app-claims-intake',
    appName: 'Claims Intake Adapter',
    buildNumber: '#312',
    branch: 'main',
    commitSha: '7c2e410',
    triggeredBy: 'a.sharma@torana.io',
    status: 'SUCCESS',
    startedAt: '2026-12-18 18:59 UTC',
    totalDurationSeconds: 312,
    stages: createStandardStages(),
  },
];

let PIPELINE_CONFIG_STORE: ConnectPipelineConfig = {
  provider: 'GitHub Actions',
  workflowFile: '.github/workflows/torana-connect-ci.yml',
  javaBuildTool: 'Maven',
  containerRegistry: 'ghcr.io/torana-integrations',
  securityScanner: 'Trivy',
  autoDeployDev: true,
  requireApprovalProd: true,
  parallelIntegrationTests: true,
  healthCheckTimeoutSeconds: 120,
};

const ENVIRONMENTS_STORE: ConnectEnvironmentRecord[] = [
  {
    id: 'env-dev',
    name: 'Development',
    tier: 'Non-Production',
    region: 'ap-northeast-1',
    cluster: 'torana-connect-dev-01',
    branchMapping: 'develop',
    secretNamespace: 'connect-dev',
    deploymentStatus: 'HEALTHY',
    instanceCount: 2,
    runtimeConfig: {
      camelVersionDefault: '4.8.1',
      javaVersionDefault: '21 LTS',
      jvmHeap: '-Xms512m -Xmx1024m',
      maxInflightExchanges: 50,
      retryAttempts: 2,
      logLevel: 'DEBUG',
    },
    observability: {
      datadogEnabled: false,
      tracingSampleRate: '100%',
      metricsScrapeInterval: '30s',
      alertChannel: '#connect-dev-alerts',
    },
    activeApps: ['document-archive-flow'],
  },
  {
    id: 'env-qa',
    name: 'QA',
    tier: 'Non-Production',
    region: 'ap-northeast-1',
    cluster: 'torana-connect-qa-01',
    branchMapping: 'main',
    secretNamespace: 'connect-qa',
    deploymentStatus: 'DEGRADED',
    instanceCount: 3,
    runtimeConfig: {
      camelVersionDefault: '4.8.1',
      javaVersionDefault: '21 LTS',
      jvmHeap: '-Xms1g -Xmx2g',
      maxInflightExchanges: 120,
      retryAttempts: 3,
      logLevel: 'DEBUG',
    },
    observability: {
      datadogEnabled: true,
      tracingSampleRate: '50%',
      metricsScrapeInterval: '15s',
      alertChannel: '#connect-qa-alerts',
    },
    activeApps: ['billing-ledger-bridge'],
  },
  {
    id: 'env-uat',
    name: 'UAT',
    tier: 'Non-Production',
    region: 'ap-northeast-1',
    cluster: 'torana-connect-uat-01',
    branchMapping: 'release/*',
    secretNamespace: 'connect-uat',
    deploymentStatus: 'DOWN',
    instanceCount: 4,
    runtimeConfig: {
      camelVersionDefault: '4.8.1',
      javaVersionDefault: '21 LTS',
      jvmHeap: '-Xms2g -Xmx4g',
      maxInflightExchanges: 250,
      retryAttempts: 3,
      logLevel: 'INFO',
    },
    observability: {
      datadogEnabled: true,
      tracingSampleRate: '25%',
      metricsScrapeInterval: '15s',
      alertChannel: '#connect-uat-alerts',
    },
    activeApps: ['underwriting-rules-svc'],
  },
  {
    id: 'env-prod',
    name: 'Production',
    tier: 'Production',
    region: 'ap-northeast-1 (multi-AZ)',
    cluster: 'torana-connect-prod-01',
    branchMapping: 'main (signed tags)',
    secretNamespace: 'connect-prod',
    deploymentStatus: 'HEALTHY',
    instanceCount: 10,
    runtimeConfig: {
      camelVersionDefault: '4.8.1',
      javaVersionDefault: '21 LTS',
      jvmHeap: '-Xms4g -Xmx6g',
      maxInflightExchanges: 500,
      retryAttempts: 5,
      logLevel: 'INFO',
    },
    observability: {
      datadogEnabled: true,
      tracingSampleRate: '10%',
      metricsScrapeInterval: '10s',
      alertChannel: '#connect-prod-oncall',
    },
    activeApps: ['policy-sync-gw', 'claims-intake-api'],
  },
];

let ACTIVITY_STORE: ConnectActivityEvent[] = [
  {
    id: 'act-1',
    timestamp: '2026-12-20 08:02 UTC',
    type: 'DEPLOYMENT',
    title: 'Queued deployment #187 for Billing Ledger Bridge (QA)',
    actor: 'operator@torana.io',
    target: 'billing-ledger-bridge',
    outcome: 'PENDING',
  },
  {
    id: 'act-2',
    timestamp: '2026-12-19 14:22 UTC',
    type: 'DEPLOYMENT',
    title: 'Deployed PolicyCenter Sync Gateway v2.4.1 to Production',
    actor: 'tamjit.das@gmail.com',
    target: 'policy-sync-gw',
    outcome: 'SUCCESS',
  },
  {
    id: 'act-3',
    timestamp: '2026-12-19 09:52 UTC',
    type: 'PIPELINE_RUN',
    title: 'Pipeline #209 failed health verification in UAT',
    actor: 'k.patel@torana.io',
    target: 'underwriting-rules-svc',
    outcome: 'FAILURE',
  },
  {
    id: 'act-4',
    timestamp: '2026-12-18 19:05 UTC',
    type: 'CONFIG_CHANGED',
    title: 'Updated SFTP staging path override for Claims Intake Adapter',
    actor: 'a.sharma@torana.io',
    target: 'claims-intake-api',
    outcome: 'SUCCESS',
  },
  {
    id: 'act-5',
    timestamp: '2026-12-16 16:30 UTC',
    type: 'APP_CREATED',
    title: 'Created draft application Document Archive Flow',
    actor: 'tamjit.das@gmail.com',
    target: 'document-archive-flow',
    outcome: 'SUCCESS',
  },
  {
    id: 'act-6',
    timestamp: '2026-12-16 16:31 UTC',
    type: 'REPO_PUBLISHED',
    title: 'Initialized GitHub repository document-archive-flow',
    actor: 'github-bot',
    target: 'torana-integrations/document-archive-flow',
    outcome: 'SUCCESS',
  },
];

let RUNTIME_GLOBAL_CONFIG_STORE: ConnectRuntimeGlobalConfig = {
  defaultCamelVersion: '4.8.1',
  defaultJavaVersion: '21 LTS',
  defaultJvmOpts: '-XX:+UseG1GC -XX:MaxRAMPercentage=75.0',
  defaultThreadPoolSize: 24,
  maxRedeliveries: 3,
  circuitBreakerThresholdPercent: 50,
  gracefulShutdownTimeoutSec: 45,
  healthEndpointPath: '/actuator/health',
};

let PLATFORM_SETTINGS_STORE: ConnectPlatformSettings = {
  platformName: 'Torana Connect',
  defaultGithubOrg: 'torana-integrations',
  defaultContainerRegistry: 'ghcr.io/torana-integrations',
  defaultCicdProvider: 'GitHub Actions',
  openBaoBaseUrl: 'https://openbao.internal.torana.io',
  datadogIntegrationEnabled: true,
  datadogSite: 'datadoghq.com',
  auditRetentionDays: 90,
  enforceToranaIdentity: true,
  karavanUrl:
    (typeof import.meta !== 'undefined' &&
      (import.meta as { env?: Record<string, string | undefined> }).env?.VITE_KARAVAN_URL?.trim()) ||
    'http://localhost:8081',
};

function prependActivity(entry: Omit<ConnectActivityEvent, 'id' | 'timestamp'>) {
  ACTIVITY_STORE = [
    {
      id: `act-${Date.now()}`,
      timestamp: formatNowTimestamp(),
      ...entry,
    },
    ...ACTIVITY_STORE,
  ];
}

export const connectMockStore = {
  getDashboard(): ConnectDashboardSummary {
    const runningApps = APPLICATIONS_STORE.filter((a) => a.status === 'ACTIVE').length;
    const failedApps = APPLICATIONS_STORE.filter((a) => a.status === 'FAILED').length;
    const pendingDeployments = DEPLOYMENTS_STORE.filter((d) => d.status === 'PENDING' || d.status === 'RUNNING').length;
    const activeRoutes = ROUTES_STORE.filter((r) => r.status === 'ACTIVE').length;
    const totalMessagesProcessed = APPLICATIONS_STORE.reduce((sum, a) => sum + a.messagesProcessed24h, 0);

    return {
      totalApps: APPLICATIONS_STORE.length,
      runningApps,
      failedApps,
      pendingDeployments,
      activeRoutes,
      totalMessagesProcessed,
      applications: [...APPLICATIONS_STORE],
      recentActivity: [...ACTIVITY_STORE],
    };
  },

  listApplications(): ConnectApplication[] {
    return [...APPLICATIONS_STORE];
  },

  getApplication(idOrAppId: string): ConnectApplication | null {
    return APPLICATIONS_STORE.find((a) => a.id === idOrAppId || a.appId === idOrAppId) ?? null;
  },

  createApplication(payload: CreateConnectAppWizardPayload, actor: string): ConnectApplication {
    const now = formatNowTimestamp();
    const id = `app-${payload.appId.toLowerCase().replace(/[^a-z0-9-]/g, '-')}`;
    const targetEnv: ConnectEnvironmentName = payload.deploymentEnvironments[0] ?? 'Development';
    const status = payload.saveAsDraft ? 'DRAFT' : 'PROVISIONING';

    const newApp: ConnectApplication = {
      id,
      appId: payload.appId,
      name: payload.name,
      description: payload.description || 'Apache Camel integration application.',
      appType: payload.appType,
      runtimeTechnology: 'Apache Camel / Spring Boot',
      camelVersion: payload.camelVersion,
      javaVersion: payload.javaVersion,
      runtimeProfile: payload.runtimeProfile,
      currentVersion: payload.saveAsDraft ? '0.1.0-draft' : '0.1.0',
      environment: targetEnv,
      status,
      health: 'PENDING',
      repositoryUrl: `https://github.com/${payload.githubOrg}/${payload.repositoryName}`,
      githubOrg: payload.githubOrg,
      repositoryName: payload.repositoryName,
      repositoryVisibility: payload.repositoryVisibility,
      defaultBranch: payload.defaultBranch,
      projectStructure: payload.projectStructure,
      lastDeploymentAt: null,
      lastUpdatedAt: now,
      messagesProcessed24h: 0,
      errorRatePercent: 0,
      avgResponseMs: 0,
      throughputRps: 0,
      selectedComponents: payload.selectedComponents,
      properties: [
        {
          key: 'camel.main.name',
          value: payload.appId,
          category: 'runtime',
          sensitive: false,
          description: 'Camel context application identifier',
        },
        {
          key: 'camel.health.path',
          value: payload.healthCheckPath,
          category: 'runtime',
          sensitive: false,
          description: 'Actuator health probe path',
        },
        ...(payload.openBaoEnabled && payload.secretPaths[0]
          ? [
              {
                key: 'APP_SECRET_REF',
                value: `openbao://${payload.secretNamespace}/${payload.appId}`,
                category: 'env' as const,
                sensitive: true,
                description: 'OpenBao secret namespace path reference',
              },
            ]
          : []),
      ],
      security: {
        toranaIdentityEnabled: payload.toranaIdentityEnabled,
        connectionStatus: payload.toranaIdentityEnabled ? 'CONFIGURED' : 'DISABLED',
        serviceIdentity: payload.serviceIdentity || `svc-${payload.appId}`,
        oauthClientId: payload.oauthClientId || `torana-connect-${payload.appId}`,
        grantTypes: ['client_credentials'],
        scopes: payload.scopes,
        permissions: payload.permissions,
        tokenAlgorithm: 'RS256',
        tokenExpirySeconds: 900,
        openBaoEnabled: payload.openBaoEnabled,
        openBaoStatus: payload.openBaoEnabled ? 'CONFIGURED' : 'DISABLED',
        secretNamespace: payload.secretNamespace,
        secretPaths: payload.secretPaths,
      },
      secretMappings: payload.secretPaths.map((path, index) => ({
        id: `sec-${id}-${index}`,
        envKey: `SECRET_${index + 1}_REF`,
        vaultPath: path,
        namespace: payload.secretNamespace,
        rotationIntervalDays: 60,
        lastRotatedAt: now,
        accessPolicy: `${payload.appId}-read`,
        status: payload.openBaoEnabled ? 'CONFIGURED' : 'PENDING',
      })),
      observability: {
        structuredLogging: payload.structuredLogging,
        metricsEnabled: payload.metricsEnabled,
        distributedTracing: payload.distributedTracing,
        openTelemetryEndpoint: payload.openTelemetryEndpoint,
        datadogEnabled: payload.datadogEnabled,
        datadogServiceTag: `torana-connect-${payload.appId}`,
        healthCheckPath: payload.healthCheckPath,
        logLevel: 'INFO',
      },
      cicd: {
        provider: payload.cicdProvider,
        buildPipeline: payload.buildPipeline,
        testPipeline: payload.testPipeline,
        containerRegistry: payload.containerRegistry,
        deploymentEnvironments: payload.deploymentEnvironments,
        deploymentStrategy: payload.deploymentStrategy,
      },
      metricsSeries: buildMetricSeries(1200, 2, 24),
    };

    APPLICATIONS_STORE = [newApp, ...APPLICATIONS_STORE];

    REPOSITORIES_STORE = [
      {
        id: `repo-${Date.now()}`,
        name: payload.repositoryName,
        organization: payload.githubOrg,
        url: newApp.repositoryUrl,
        visibility: payload.repositoryVisibility,
        defaultBranch: payload.defaultBranch,
        lastCommitSha: 'init001',
        lastCommitMessage: `Initial ${payload.projectStructure} scaffold (simulated)`,
        lastCommitAt: now,
        syncStatus: payload.saveAsDraft ? 'PENDING' : 'SYNCED',
        connectedAppId: newApp.id,
        connectedAppName: newApp.name,
      },
      ...REPOSITORIES_STORE,
    ];

    prependActivity({
      type: 'APP_CREATED',
      title: `${payload.saveAsDraft ? 'Saved draft' : 'Created'} application ${payload.name}`,
      actor,
      target: payload.appId,
      outcome: payload.saveAsDraft ? 'PENDING' : 'SUCCESS',
    });

    if (!payload.saveAsDraft) {
      prependActivity({
        type: 'REPO_PUBLISHED',
        title: `Simulated repository scaffold for ${payload.githubOrg}/${payload.repositoryName}`,
        actor,
        target: `${payload.githubOrg}/${payload.repositoryName}`,
        outcome: 'SUCCESS',
      });
    }

    return newApp;
  },

  updateApplicationProperties(appId: string, properties: ConnectConfigProperty[], actor: string): ConnectApplication {
    const now = formatNowTimestamp();
    let updated: ConnectApplication | null = null;
    APPLICATIONS_STORE = APPLICATIONS_STORE.map((app) => {
      if (app.id !== appId && app.appId !== appId) return app;
      updated = { ...app, properties, lastUpdatedAt: now };
      return updated;
    });
    if (!updated) throw new Error('Application not found');
    const result: ConnectApplication = updated;
    prependActivity({
      type: 'CONFIG_CHANGED',
      title: `Updated configuration properties for ${result.name}`,
      actor,
      target: result.appId,
      outcome: 'SUCCESS',
    });
    return result;
  },

  updateApplicationStatus(appId: string, status: ConnectApplication['status'], actor: string): ConnectApplication {
    const now = formatNowTimestamp();
    let updated: ConnectApplication | null = null;
    APPLICATIONS_STORE = APPLICATIONS_STORE.map((app) => {
      if (app.id !== appId && app.appId !== appId) return app;
      updated = {
        ...app,
        status,
        health: status === 'ACTIVE' ? 'HEALTHY' : status === 'FAILED' ? 'DOWN' : 'PENDING',
        lastUpdatedAt: now,
      };
      return updated;
    });
    if (!updated) throw new Error('Application not found');
    const result: ConnectApplication = updated;
    prependActivity({
      type: 'CONFIG_CHANGED',
      title: `Set ${result.name} status to ${status}`,
      actor,
      target: result.appId,
      outcome: 'SUCCESS',
    });
    return result;
  },

  listRoutes(appId?: string): ConnectRoute[] {
    if (!appId) return [...ROUTES_STORE];
    return ROUTES_STORE.filter((r) => r.appId === appId);
  },

  listComponents(): ConnectComponentCatalogItem[] {
    return [...COMPONENT_CATALOG];
  },

  listRepositories(): ConnectRepository[] {
    return [...REPOSITORIES_STORE];
  },

  syncRepository(repoId: string, actor: string): ConnectRepository {
    const now = formatNowTimestamp();
    let updated: ConnectRepository | null = null;
    REPOSITORIES_STORE = REPOSITORIES_STORE.map((repo) => {
      if (repo.id !== repoId) return repo;
      updated = { ...repo, syncStatus: 'SYNCED', lastCommitAt: now };
      return updated;
    });
    if (!updated) throw new Error('Repository not found');
    const result: ConnectRepository = updated;
    prependActivity({
      type: 'REPO_PUBLISHED',
      title: `Synchronized repository ${result.organization}/${result.name}`,
      actor,
      target: `${result.organization}/${result.name}`,
      outcome: 'SUCCESS',
    });
    return result;
  },

  addRepository(
    input: { name: string; organization: string; visibility: 'Private' | 'Internal' | 'Public'; defaultBranch: string; connectedAppId: string | null },
    actor: string
  ): ConnectRepository {
    const now = formatNowTimestamp();
    const linkedApp = input.connectedAppId ? APPLICATIONS_STORE.find((a) => a.id === input.connectedAppId) : null;
    const repo: ConnectRepository = {
      id: `repo-${Date.now()}`,
      name: input.name,
      organization: input.organization,
      url: `https://github.com/${input.organization}/${input.name}`,
      visibility: input.visibility,
      defaultBranch: input.defaultBranch || 'main',
      lastCommitSha: '00f1a2b',
      lastCommitMessage: 'Connected repository (simulated)',
      lastCommitAt: now,
      syncStatus: 'SYNCED',
      connectedAppId: linkedApp?.id ?? null,
      connectedAppName: linkedApp?.name ?? null,
    };
    REPOSITORIES_STORE = [repo, ...REPOSITORIES_STORE];
    prependActivity({
      type: 'REPO_PUBLISHED',
      title: `Connected repository ${repo.organization}/${repo.name}`,
      actor,
      target: `${repo.organization}/${repo.name}`,
      outcome: 'SUCCESS',
    });
    return repo;
  },

  listDeployments(appId?: string): ConnectDeployment[] {
    if (!appId) return [...DEPLOYMENTS_STORE];
    return DEPLOYMENTS_STORE.filter((d) => d.appId === appId);
  },

  triggerDeployment(
    payload: {
      appId: string;
      environment: ConnectEnvironmentName;
      version: string;
      action: 'DEPLOY' | 'REDEPLOY' | 'ROLLBACK';
      actor: string;
      notes?: string;
    }
  ): ConnectDeployment {
    const app = APPLICATIONS_STORE.find((a) => a.id === payload.appId || a.appId === payload.appId);
    if (!app) throw new Error('Application not found');

    const now = formatNowTimestamp();
    const buildNum = `#${420 + DEPLOYMENTS_STORE.length}`;
    const status = payload.action === 'ROLLBACK' ? 'SUCCESS' : 'SUCCESS';
    const deployment: ConnectDeployment = {
      id: `dep-${Date.now()}`,
      appId: app.id,
      appName: app.name,
      version: payload.version,
      environment: payload.environment,
      buildNumber: buildNum,
      status,
      initiatedBy: payload.actor,
      deployedAt: now,
      durationSeconds: payload.action === 'ROLLBACK' ? 68 : 124,
      strategy: app.cicd.deploymentStrategy,
      commitSha: Math.random().toString(16).slice(2, 9),
      notes:
        payload.notes ||
        (payload.action === 'ROLLBACK'
          ? `Simulated rollback to version ${payload.version} in ${payload.environment}.`
          : `Simulated ${payload.action.toLowerCase()} of version ${payload.version} to ${payload.environment}.`),
    };

    DEPLOYMENTS_STORE = [deployment, ...DEPLOYMENTS_STORE];

    APPLICATIONS_STORE = APPLICATIONS_STORE.map((item) =>
      item.id === app.id
        ? {
            ...item,
            currentVersion: payload.version,
            environment: payload.environment,
            status: 'ACTIVE',
            health: 'HEALTHY',
            lastDeploymentAt: now,
            lastUpdatedAt: now,
          }
        : item
    );

    prependActivity({
      type: 'DEPLOYMENT',
      title: `${payload.action === 'ROLLBACK' ? 'Rolled back' : payload.action === 'REDEPLOY' ? 'Redeployed' : 'Deployed'} ${app.name} (${payload.version}) to ${payload.environment}`,
      actor: payload.actor,
      target: app.appId,
      outcome: 'SUCCESS',
    });

    return deployment;
  },

  listPipelineRuns(): ConnectPipelineRun[] {
    return [...PIPELINE_RUNS_STORE];
  },

  triggerPipelineRun(appId: string, branch: string, actor: string): ConnectPipelineRun {
    const app = APPLICATIONS_STORE.find((a) => a.id === appId || a.appId === appId);
    if (!app) throw new Error('Application not found');

    const now = formatNowTimestamp();
    const buildNumber = `#${430 + PIPELINE_RUNS_STORE.length}`;
    const run: ConnectPipelineRun = {
      id: `run-${Date.now()}`,
      pipelineName: app.cicd.buildPipeline.split('/').pop() ?? 'ci.yml',
      provider: 'GitHub Actions',
      appId: app.id,
      appName: app.name,
      buildNumber,
      branch: branch || app.defaultBranch,
      commitSha: Math.random().toString(16).slice(2, 9),
      triggeredBy: actor,
      status: 'SUCCESS',
      startedAt: now,
      totalDurationSeconds: 298,
      stages: createStandardStages(),
    };

    PIPELINE_RUNS_STORE = [run, ...PIPELINE_RUNS_STORE];
    prependActivity({
      type: 'PIPELINE_RUN',
      title: `Executed GitHub Actions pipeline ${buildNumber} for ${app.name}`,
      actor,
      target: app.appId,
      outcome: 'SUCCESS',
    });
    return run;
  },

  getPipelineConfig(): ConnectPipelineConfig {
    return { ...PIPELINE_CONFIG_STORE };
  },

  savePipelineConfig(config: ConnectPipelineConfig, actor: string): ConnectPipelineConfig {
    PIPELINE_CONFIG_STORE = { ...config };
    prependActivity({
      type: 'CONFIG_CHANGED',
      title: 'Updated GitHub Actions CI/CD pipeline configuration',
      actor,
      target: config.workflowFile,
      outcome: 'SUCCESS',
    });
    return { ...PIPELINE_CONFIG_STORE };
  },

  listEnvironments(): ConnectEnvironmentRecord[] {
    return [...ENVIRONMENTS_STORE];
  },

  getRuntimeGlobalConfig(): ConnectRuntimeGlobalConfig {
    return { ...RUNTIME_GLOBAL_CONFIG_STORE };
  },

  saveRuntimeGlobalConfig(config: ConnectRuntimeGlobalConfig, actor: string): ConnectRuntimeGlobalConfig {
    RUNTIME_GLOBAL_CONFIG_STORE = { ...config };
    prependActivity({
      type: 'CONFIG_CHANGED',
      title: 'Updated global Apache Camel runtime defaults',
      actor,
      target: 'runtime-config',
      outcome: 'SUCCESS',
    });
    return { ...RUNTIME_GLOBAL_CONFIG_STORE };
  },

  getPlatformSettings(): ConnectPlatformSettings {
    return { ...PLATFORM_SETTINGS_STORE };
  },

  savePlatformSettings(settings: ConnectPlatformSettings, actor: string): ConnectPlatformSettings {
    PLATFORM_SETTINGS_STORE = { ...settings };
    prependActivity({
      type: 'CONFIG_CHANGED',
      title: 'Updated Torana Connect platform settings',
      actor,
      target: 'platform-settings',
      outcome: 'SUCCESS',
    });
    return { ...PLATFORM_SETTINGS_STORE };
  },
};
