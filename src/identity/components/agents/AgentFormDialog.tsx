import { useEffect, useState, type FormEvent } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { Button } from '@/src/shared/components/ui/button';
import { Input } from '@/src/shared/components/ui/input';
import { useCreateAgent, useUpdateAgent } from '@/src/identity/hooks/useAgents';
import type { AgentAuthMethod, AgentType, IamAgent, Role } from '@/src/identity/types/iam';
import type { Organization } from '@/src/identity/types/organization';

interface AgentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingAgent: IamAgent | null;
  organizations: Organization[];
  roles: Role[];
}

const AGENT_TYPES: Array<{ value: AgentType; label: string }> = [
  { value: 'SERVICE', label: 'Service Account' },
  { value: 'AI_AGENT', label: 'AI Agent' },
  { value: 'WORKFLOW', label: 'Workflow Runner' },
  { value: 'AUTOMATION', label: 'Automation Worker' },
];

const AUTH_METHODS: Array<{ value: AgentAuthMethod; label: string }> = [
  { value: 'OAUTH2_CLIENT_CREDENTIALS', label: 'OAuth2 Client Credentials' },
  { value: 'MTLS', label: 'Mutual TLS (mTLS)' },
  { value: 'API_KEY', label: 'API Key' },
];

const SELECT_CLASS =
  'h-9 w-full rounded-lg border border-[#C9D5E8] bg-white px-3 text-xs text-slate-900 shadow-[0_1px_1px_rgba(7,11,20,0.03)] transition-[border-color,box-shadow] duration-150 focus:border-[#0057FF] focus:outline-none focus:ring-4 focus:ring-[#0057FF]/12 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:focus:border-zinc-400 dark:focus:ring-zinc-400/20';

function slugifyClientId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return slug ? `agt_${slug}` : '';
}

export function AgentFormDialog({
  open,
  onOpenChange,
  editingAgent,
  organizations,
  roles,
}: AgentFormDialogProps) {
  const createMutation = useCreateAgent();
  const updateMutation = useUpdateAgent();
  const isEditing = Boolean(editingAgent);

  const [name, setName] = useState('');
  const [clientId, setClientId] = useState('');
  const [clientIdTouched, setClientIdTouched] = useState(false);
  const [description, setDescription] = useState('');
  const [type, setType] = useState<AgentType>('SERVICE');
  const [authMethod, setAuthMethod] = useState<AgentAuthMethod>('OAUTH2_CLIENT_CREDENTIALS');
  const [organizationId, setOrganizationId] = useState('');
  const [selectedRoleIds, setSelectedRoleIds] = useState<string[]>([]);
  const [scopesInput, setScopesInput] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editingAgent) {
        setName(editingAgent.name);
        setClientId(editingAgent.clientId);
        setClientIdTouched(true);
        setDescription(editingAgent.description);
        setType(editingAgent.type);
        setAuthMethod(editingAgent.authMethod);
        setOrganizationId(editingAgent.organizationId || organizations[0]?.id || '');
        setSelectedRoleIds(editingAgent.roleIds);
        setScopesInput(editingAgent.scopes.join(', '));
      } else {
        setName('');
        setClientId('');
        setClientIdTouched(false);
        setDescription('');
        setType('SERVICE');
        setAuthMethod('OAUTH2_CLIENT_CREDENTIALS');
        setOrganizationId(organizations[0]?.id ?? '');
        setSelectedRoleIds(roles[0] ? [roles[roles.length - 1].id] : []);
        setScopesInput('');
      }
      setValidationError(null);
      createMutation.reset();
      updateMutation.reset();
    }
  }, [open, editingAgent, organizations, roles]);

  const toggleRole = (roleId: string) => {
    setSelectedRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setValidationError(null);

    if (!name.trim()) {
      setValidationError('Enter an agent display name.');
      return;
    }

    const finalClientId = (clientId.trim() || slugifyClientId(name)).toLowerCase();
    if (!isEditing && !finalClientId) {
      setValidationError('Enter a unique client ID for this agent.');
      return;
    }
    if (!organizationId) {
      setValidationError('Select an organization for this agent.');
      return;
    }

    const scopes = Array.from(
      new Set(
        scopesInput
          .split(/[\s,]+/)
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

    try {
      if (editingAgent) {
        await updateMutation.mutateAsync({
          id: editingAgent.id,
          name: name.trim(),
          description: description.trim(),
          type,
          authMethod,
          organizationId,
          roleIds: selectedRoleIds,
          scopes,
        });
      } else {
        await createMutation.mutateAsync({
          name: name.trim(),
          description: description.trim(),
          clientId: finalClientId,
          type,
          authMethod,
          organizationId,
          roleIds: selectedRoleIds,
          scopes,
        });
      }
      onOpenChange(false);
    } catch (err) {
      setValidationError(err instanceof Error ? err.message : 'Unable to save agent.');
    }
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="animate-overlay-in fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] dark:bg-black/70" />
        <DialogPrimitive.Content className="fixed left-1/2 top-1/2 z-50 max-h-[90vh] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-[#D5DFEE] bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#282832] dark:bg-[#18181D] dark:text-white">
          <div className="flex items-start justify-between gap-4">
            <div>
              <DialogPrimitive.Title className="font-display text-lg font-semibold tracking-tight text-slate-900 dark:text-white">
                {isEditing ? 'Edit agent' : 'Create agent'}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {isEditing
                  ? 'Update agent identity metadata, organization, authentication method, and role bindings.'
                  : 'Register a non-human agent identity and bind it to an organization, roles, and scopes.'}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
            >
              <X className="h-4 w-4" />
            </DialogPrimitive.Close>
          </div>

          <form onSubmit={(e) => void handleSubmit(e)} className="mt-5 space-y-4" noValidate>
            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800 dark:border-rose-900/70 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="agent-name" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Agent name
                </label>
                <Input
                  id="agent-name"
                  placeholder="e.g. Policy Sync Agent"
                  value={name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    setName(nextName);
                    if (!isEditing && !clientIdTouched) {
                      setClientId(slugifyClientId(nextName));
                    }
                  }}
                  disabled={isPending}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="agent-client-id" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Client ID
                </label>
                <Input
                  id="agent-client-id"
                  placeholder="agt_policy_sync"
                  value={clientId}
                  onChange={(e) => {
                    setClientIdTouched(true);
                    setClientId(e.target.value);
                  }}
                  disabled={isPending || isEditing}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="agent-description" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Description <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <textarea
                id="agent-description"
                rows={2}
                placeholder="Describe what workloads or APIs this agent accesses..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={isPending}
                className="w-full rounded-lg border border-[#C9D5E8] bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-[border-color,box-shadow] duration-150 focus-visible:border-[#0057FF] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#0057FF]/12 disabled:opacity-50 dark:border-[#30303B] dark:bg-[#141418] dark:text-white dark:placeholder:text-slate-400 dark:focus-visible:border-zinc-400 dark:focus-visible:ring-zinc-400/20"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="agent-type" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Agent type
                </label>
                <select
                  id="agent-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as AgentType)}
                  disabled={isPending}
                  className={SELECT_CLASS}
                >
                  {AGENT_TYPES.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="agent-auth-method" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                  Authentication method
                </label>
                <select
                  id="agent-auth-method"
                  value={authMethod}
                  onChange={(e) => setAuthMethod(e.target.value as AgentAuthMethod)}
                  disabled={isPending}
                  className={SELECT_CLASS}
                >
                  {AUTH_METHODS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="agent-org" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Organization
              </label>
              <select
                id="agent-org"
                value={organizationId}
                onChange={(e) => setOrganizationId(e.target.value)}
                disabled={isPending}
                className={SELECT_CLASS}
              >
                {organizations.length === 0 ? (
                  <option value="">No organizations available</option>
                ) : (
                  organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name} ({org.domain})
                    </option>
                  ))
                )}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="agent-scopes" className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                Scopes <span className="font-normal text-slate-400">(comma or space separated)</span>
              </label>
              <Input
                id="agent-scopes"
                placeholder="e.g. policy:read, directory:sync"
                value={scopesInput}
                onChange={(e) => setScopesInput(e.target.value)}
                disabled={isPending}
                className="font-mono text-xs"
              />
            </div>

            <div className="space-y-2">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-200">
                Assigned roles
              </div>
              <div className="max-h-36 space-y-1.5 overflow-y-auto rounded-lg border border-[#D5DFEE] bg-[#F6F9FD] p-3 dark:border-[#282832] dark:bg-[#141418]">
                {roles.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">No roles available.</p>
                ) : (
                  roles.map((role) => (
                    <label
                      key={role.id}
                      className="flex cursor-pointer items-start gap-2.5 rounded-md px-1.5 py-1 text-xs transition-colors hover:bg-[#EAF1FB] dark:hover:bg-[#24242C]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedRoleIds.includes(role.id)}
                        onChange={() => toggleRole(role.id)}
                        disabled={isPending}
                        className="mt-0.5 h-3.5 w-3.5 rounded accent-[#0057FF] dark:accent-zinc-200"
                      />
                      <span className="min-w-0">
                        <span className="block font-medium text-slate-900 dark:text-white">
                          {role.name}
                        </span>
                        <span className="block truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {role.description}
                        </span>
                      </span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 border-t border-[#DCE5F2] pt-4 dark:border-[#282832]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isPending}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" disabled={isPending}>
                {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                <span>{isEditing ? 'Save changes' : 'Create agent'}</span>
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
