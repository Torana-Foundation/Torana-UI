import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Pencil, Power, X } from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import type { IamAgent, Role } from '@/src/identity/types/iam';
import type { Organization } from '@/src/identity/types/organization';

interface AgentDetailsDrawerProps {
  agent: IamAgent | null;
  onClose: () => void;
  organizations: Organization[];
  roles: Role[];
  onEdit: (agent: IamAgent) => void;
  onToggleStatus: (agentId: string) => void;
  togglingStatus: boolean;
}

const AGENT_TYPE_LABELS: Record<IamAgent['type'], string> = {
  SERVICE: 'Service Account',
  AI_AGENT: 'AI Agent',
  WORKFLOW: 'Workflow Runner',
  AUTOMATION: 'Automation Worker',
};

const AUTH_METHOD_LABELS: Record<IamAgent['authMethod'], string> = {
  OAUTH2_CLIENT_CREDENTIALS: 'OAuth2 Client Credentials',
  MTLS: 'Mutual TLS (mTLS)',
  API_KEY: 'API Key',
};

export function AgentDetailsDrawer({
  agent,
  onClose,
  organizations,
  roles,
  onEdit,
  onToggleStatus,
  togglingStatus,
}: AgentDetailsDrawerProps) {
  const organization = agent
    ? organizations.find((o) => o.id === agent.organizationId) ?? null
    : null;
  const agentRoles = agent ? roles.filter((r) => agent.roleIds.includes(r.id)) : [];

  return (
    <DialogPrimitive.Root open={Boolean(agent)} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="animate-overlay-in fixed inset-0 z-50 bg-black/45 backdrop-blur-[2px] dark:bg-black/60" />
        <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#D5DFEE] bg-white text-slate-900 shadow-2xl focus:outline-none dark:border-[#282832] dark:bg-[#18181D] dark:text-white">
          {agent && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-[#DCE5F2] px-6 py-5 dark:border-[#282832]">
                <div className="min-w-0">
                  <DialogPrimitive.Title className="truncate font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {agent.name}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-300">
                    {agent.clientId}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close agent details"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                {agent.description && (
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {agent.description}
                  </p>
                )}

                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onEdit(agent);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit agent</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={togglingStatus}
                    onClick={() => onToggleStatus(agent.id)}
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{agent.status === 'ACTIVE' ? 'Deactivate agent' : 'Activate agent'}</span>
                  </Button>
                </div>

                {/* Metadata */}
                <div className="border-t border-[#DCE5F2] pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Agent identity details
                  </h3>
                  <dl className="mt-2 divide-y divide-[#E5ECF6] text-xs dark:divide-[#282832]">
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Agent ID</dt>
                      <dd className="font-mono text-slate-900 dark:text-white">{agent.id}</dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                      <dd>
                        <StatusIndicator status={agent.status} />
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Type</dt>
                      <dd className="text-slate-800 dark:text-slate-200">
                        {AGENT_TYPE_LABELS[agent.type]}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Auth method</dt>
                      <dd className="text-slate-800 dark:text-slate-200">
                        {AUTH_METHOD_LABELS[agent.authMethod]}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Last active</dt>
                      <dd className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        {agent.lastActiveAt ?? 'Never'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Created</dt>
                      <dd className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        {agent.createdAt}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Organization */}
                <div className="border-t border-[#DCE5F2] pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Organization
                  </h3>
                  {!organization ? (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      No organization assigned.
                    </p>
                  ) : (
                    <div className="mt-2 flex items-center justify-between rounded-lg border border-[#D5DFEE] bg-[#F6F9FD] px-3 py-2.5 text-xs dark:border-[#282832] dark:bg-[#141418]">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {organization.name}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {organization.domain}
                      </span>
                    </div>
                  )}
                </div>

                {/* Scopes */}
                <div className="border-t border-[#DCE5F2] pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Authorized scopes ({agent.scopes.length})
                  </h3>
                  {agent.scopes.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      No scopes configured.
                    </p>
                  ) : (
                    <p className="mt-2 font-mono text-xs leading-relaxed text-[#0057FF] dark:text-zinc-200">
                      {agent.scopes.join(' · ')}
                    </p>
                  )}
                </div>

                {/* Assigned Roles */}
                <div className="border-t border-[#DCE5F2] pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Assigned roles ({agentRoles.length})
                  </h3>
                  {agentRoles.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      No roles assigned.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-[#E5ECF6] rounded-lg border border-[#D5DFEE] bg-[#F6F9FD] dark:divide-[#282832] dark:border-[#282832] dark:bg-[#141418]">
                      {agentRoles.map((role) => (
                        <li key={role.id} className="px-3 py-2.5">
                          <div className="text-xs font-medium text-slate-900 dark:text-white">
                            {role.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {role.description}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
