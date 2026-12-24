import type { CreateAgentPayload, IamAgent, UpdateAgentPayload } from '@/src/identity/types/iam';

let AGENTS_STORE: IamAgent[] = [
  {
    id: 'agt-01',
    name: 'Policy Ingestion Agent',
    description: 'Automates inbound PolicyCenter event validation and directory synchronization.',
    clientId: 'agt_policy_ingestion_prod',
    type: 'SERVICE',
    authMethod: 'OAUTH2_CLIENT_CREDENTIALS',
    status: 'ACTIVE',
    organizationId: 'org-01',
    roleIds: ['role-iam-operator'],
    scopes: ['policy:read', 'policy:write', 'directory:sync'],
    lastActiveAt: '2026-12-24 08:41 UTC',
    createdAt: '2025-10-12',
  },
  {
    id: 'agt-02',
    name: 'Claims Triage Agent',
    description: 'Classifies incoming claim payloads and invokes authorized review workflows.',
    clientId: 'agt_claims_triage_ai',
    type: 'AI_AGENT',
    authMethod: 'OAUTH2_CLIENT_CREDENTIALS',
    status: 'ACTIVE',
    organizationId: 'org-02',
    roleIds: ['role-auditor'],
    scopes: ['claim:read', 'claim:triage'],
    lastActiveAt: '2026-12-24 08:55 UTC',
    createdAt: '2026-01-19',
  },
  {
    id: 'agt-03',
    name: 'SCIM Provisioning Runner',
    description: 'Scheduled directory reconciliation job syncing tenant group memberships.',
    clientId: 'agt_scim_sync_worker',
    type: 'AUTOMATION',
    authMethod: 'MTLS',
    status: 'ACTIVE',
    organizationId: 'org-00',
    roleIds: ['role-admin'],
    scopes: ['scim:read', 'scim:write', 'users:read'],
    lastActiveAt: '2026-12-24 07:30 UTC',
    createdAt: '2025-11-04',
  },
  {
    id: 'agt-04',
    name: 'Legacy EDI Forwarder',
    description: 'Batch connector staged for deprecation pending migration to Connect gateway.',
    clientId: 'agt_legacy_edi_batch',
    type: 'WORKFLOW',
    authMethod: 'API_KEY',
    status: 'INACTIVE',
    organizationId: 'org-03',
    roleIds: ['role-auditor'],
    scopes: ['edi:read'],
    lastActiveAt: '2026-11-08 16:12 UTC',
    createdAt: '2025-07-22',
  },
];

function formatDateOnly(): string {
  return new Date().toISOString().slice(0, 10);
}

export const agentsMockStore = {
  list(): IamAgent[] {
    return AGENTS_STORE.map((a) => ({ ...a, roleIds: [...a.roleIds], scopes: [...a.scopes] }));
  },

  create(payload: CreateAgentPayload): IamAgent {
    const normalizedClientId = payload.clientId.trim().toLowerCase();
    if (AGENTS_STORE.some((a) => a.clientId.toLowerCase() === normalizedClientId)) {
      throw new Error(`An agent with client ID "${payload.clientId}" already exists.`);
    }

    const newAgent: IamAgent = {
      id: `agt-${String(Date.now()).slice(-6)}`,
      name: payload.name.trim(),
      description: payload.description.trim(),
      clientId: normalizedClientId,
      type: payload.type,
      authMethod: payload.authMethod,
      status: 'ACTIVE',
      organizationId: payload.organizationId,
      roleIds: [...payload.roleIds],
      scopes: [...payload.scopes],
      lastActiveAt: null,
      createdAt: formatDateOnly(),
    };

    AGENTS_STORE = [newAgent, ...AGENTS_STORE];
    return { ...newAgent, roleIds: [...newAgent.roleIds], scopes: [...newAgent.scopes] };
  },

  update(payload: UpdateAgentPayload): IamAgent {
    const idx = AGENTS_STORE.findIndex((a) => a.id === payload.id);
    if (idx === -1) {
      throw new Error('Agent not found.');
    }

    const updated: IamAgent = {
      ...AGENTS_STORE[idx],
      name: payload.name.trim(),
      description: payload.description.trim(),
      type: payload.type,
      authMethod: payload.authMethod,
      organizationId: payload.organizationId,
      roleIds: [...payload.roleIds],
      scopes: [...payload.scopes],
    };

    AGENTS_STORE = AGENTS_STORE.map((a, i) => (i === idx ? updated : a));
    return { ...updated, roleIds: [...updated.roleIds], scopes: [...updated.scopes] };
  },

  toggleStatus(agentId: string): IamAgent {
    const idx = AGENTS_STORE.findIndex((a) => a.id === agentId);
    if (idx === -1) {
      throw new Error('Agent not found.');
    }

    const current = AGENTS_STORE[idx];
    const updated: IamAgent = {
      ...current,
      status: current.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE',
    };

    AGENTS_STORE = AGENTS_STORE.map((a, i) => (i === idx ? updated : a));
    return { ...updated, roleIds: [...updated.roleIds], scopes: [...updated.scopes] };
  },
};
