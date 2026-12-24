import type {
  CreateForgeProjectPayload,
  ForgeProject,
  UpdateForgeProjectPayload,
} from '@/src/forge/types/forge';

const STORAGE_KEY = 'torana_forge_projects_v1';

const SEED_PROJECTS: ForgeProject[] = [
  {
    id: 'prj-claims-automation',
    name: 'Claims Automation Hub',
    slug: 'claims-automation-hub',
    description:
      'Coordinates underwriting, claims triage, and fraud review departments with dedicated AI agents, service backends, and accountable human principals.',
    environment: 'Production',
    status: 'ACTIVE',
    createdAt: '2026-10-14T09:30:00Z',
    updatedAt: '2026-12-20T14:22:00Z',
    departments: [
      {
        id: 'dept-claims-triage',
        name: 'Claims Triage',
        code: 'CLM-TRG',
        description: 'Intake classification, FNOL enrichment, and adjuster routing.',
        humanPrincipal: {
          userId: 'usr-priya',
          name: 'Priya Nair',
          email: 'priya.nair@torana.dev',
          role: 'VP, Claims Operations',
        },
        agents: [
          {
            id: 'fag-fnol-classifier',
            name: 'FNOL Triage Agent',
            clientId: 'torana-agent-fnol-triage',
            role: 'Intake Classifier',
            modelOrRuntime: 'OAuth2 Client Credentials · Policy Workflow',
            source: 'new',
          },
          {
            id: 'fag-doc-extract',
            name: 'Document Extraction Agent',
            clientId: 'torana-agent-doc-extract',
            role: 'Evidence Parser',
            modelOrRuntime: 'mTLS · Spring Boot Worker',
            source: 'new',
          },
        ],
        backends: [
          {
            id: 'bck-claims-core',
            name: 'Claims Core API',
            type: 'REST API',
            baseUrl: 'https://claims-core.internal/api/v2',
            authMode: 'OAuth2',
            description: 'Primary policy and claim lifecycle service.',
          },
          {
            id: 'bck-doc-vault',
            name: 'Evidence Document Store',
            type: 'Spring Boot',
            baseUrl: 'https://doc-vault.internal/v1',
            authMode: 'mTLS',
            description: 'Encrypted storage and metadata indexing for claim packets.',
          },
        ],
      },
      {
        id: 'dept-fraud-review',
        name: 'Fraud & Compliance',
        code: 'FRD-CMP',
        description: 'Anomaly scoring, sanction checks, and human escalation queues.',
        humanPrincipal: {
          userId: 'usr-david',
          name: 'David Morales',
          email: 'david.morales@torana.dev',
          role: 'Director, Risk & Compliance',
        },
        agents: [
          {
            id: 'fag-risk-scorer',
            name: 'Anomaly Scoring Agent',
            clientId: 'torana-agent-risk-scorer',
            role: 'Risk Analyst',
            modelOrRuntime: 'OAuth2 Client Credentials · Read-only Audit',
            source: 'new',
          },
        ],
        backends: [
          {
            id: 'bck-siu-engine',
            name: 'SIU Scoring Service',
            type: 'gRPC',
            baseUrl: 'grpcs://siu-engine.internal:9443',
            authMode: 'mTLS',
            description: 'Low-latency fraud heuristics and graph scoring.',
          },
          {
            id: 'bck-audit-ledger',
            name: 'Immutable Audit Ledger',
            type: 'Microservice',
            baseUrl: 'https://audit-ledger.internal/api/v1',
            authMode: 'OAuth2',
            description: 'Records agent recommendations and human approvals.',
          },
          {
            id: 'bck-sanction-sync',
            name: 'Sanctions Screening Worker',
            type: 'Worker',
            baseUrl: 'https://sanctions-worker.internal/jobs',
            authMode: 'API Key',
            description: 'Scheduled watchlist synchronization job runner.',
          },
        ],
      },
    ],
  },
  {
    id: 'prj-developer-portal',
    name: 'Partner Onboarding Suite',
    slug: 'partner-onboarding-suite',
    description:
      'Self-service partner provisioning workflow bridging API management and security review teams.',
    environment: 'Staging',
    status: 'DRAFT',
    createdAt: '2026-12-02T11:10:00Z',
    updatedAt: '2026-12-18T16:45:00Z',
    departments: [
      {
        id: 'dept-partner-ops',
        name: 'Partner Operations',
        code: 'PRT-OPS',
        description: 'Handles tenant setup, credential issuance, and sandbox access.',
        humanPrincipal: {
          name: 'Elena Vance',
          email: 'elena.vance@torana.dev',
          role: 'Head of Partner Engineering',
        },
        agents: [
          {
            id: 'fag-onboard-concierge',
            name: 'Onboarding Review Agent',
            clientId: 'torana-agent-partner-review',
            role: 'KYB Verifier',
            modelOrRuntime: 'OAuth2 Client Credentials · Sandbox Scoped',
            source: 'new',
          },
        ],
        backends: [
          {
            id: 'bck-partner-registry',
            name: 'Partner Registry GraphQL',
            type: 'GraphQL',
            baseUrl: 'https://partners.staging.internal/graphql',
            authMode: 'OAuth2',
            description: 'Tenant profile, quota, and entitlement graph.',
          },
          {
            id: 'bck-notify-svc',
            name: 'Notification Dispatcher',
            type: 'REST API',
            baseUrl: 'https://notify.staging.internal/v1',
            authMode: 'API Key',
            description: 'Sends approval notices and onboarding webhooks.',
          },
        ],
      },
    ],
  },
];

function loadProjects(): ForgeProject[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(SEED_PROJECTS);
    const parsed = JSON.parse(raw) as ForgeProject[];
    if (!Array.isArray(parsed)) return structuredClone(SEED_PROJECTS);
    return parsed;
  } catch {
    return structuredClone(SEED_PROJECTS);
  }
}

function saveProjects(projects: ForgeProject[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch {
    // Ignore storage quota errors in restricted preview sessions
  }
}

let projectsState: ForgeProject[] = loadProjects();

export const forgeMockStore = {
  list(): ForgeProject[] {
    return structuredClone(projectsState);
  },

  create(payload: CreateForgeProjectPayload): ForgeProject {
    const now = new Date().toISOString();
    const created: ForgeProject = {
      id: `prj-${Date.now().toString(36)}`,
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: payload.description.trim(),
      environment: payload.environment,
      status: payload.status,
      departments: structuredClone(payload.departments),
      createdAt: now,
      updatedAt: now,
    };
    projectsState = [created, ...projectsState];
    saveProjects(projectsState);
    return structuredClone(created);
  },

  update(payload: UpdateForgeProjectPayload): ForgeProject {
    const idx = projectsState.findIndex((p) => p.id === payload.id);
    if (idx === -1) {
      throw new Error(`Project "${payload.id}" was not found.`);
    }
    const updated: ForgeProject = {
      ...projectsState[idx],
      name: payload.name.trim(),
      slug: payload.slug.trim(),
      description: payload.description.trim(),
      environment: payload.environment,
      status: payload.status,
      departments: structuredClone(payload.departments),
      updatedAt: new Date().toISOString(),
    };
    projectsState = projectsState.map((p) => (p.id === updated.id ? updated : p));
    saveProjects(projectsState);
    return structuredClone(updated);
  },

  remove(projectId: string): void {
    projectsState = projectsState.filter((p) => p.id !== projectId);
    saveProjects(projectsState);
  },
};
