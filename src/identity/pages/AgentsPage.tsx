import { useMemo, useState } from 'react';
import { AlertCircle, Bot, Eye, Pencil, Plus, Power, Search } from 'lucide-react';
import { AgentDetailsDrawer } from '@/src/identity/components/agents/AgentDetailsDrawer';
import { AgentFormDialog } from '@/src/identity/components/agents/AgentFormDialog';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useAgents, useToggleAgentStatus } from '@/src/identity/hooks/useAgents';
import { useOrganizations } from '@/src/identity/hooks/useOrganizations';
import { useRoles } from '@/src/identity/hooks/useRoles';
import { cn } from '@/src/shared/lib/utils';
import type { AgentStatus, IamAgent } from '@/src/identity/types/iam';

const STATUS_FILTERS: Array<{ value: 'ALL' | AgentStatus; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

const TYPE_LABELS: Record<IamAgent['type'], string> = {
  SERVICE: 'Service',
  AI_AGENT: 'AI Agent',
  WORKFLOW: 'Workflow',
  AUTOMATION: 'Automation',
};

export function AgentsPage() {
  const { data: agents, isLoading, isError, error, refetch } = useAgents();
  const { data: organizations = [] } = useOrganizations();
  const { data: roles = [] } = useRoles();
  const toggleStatusMutation = useToggleAgentStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AgentStatus>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingAgent, setEditingAgent] = useState<IamAgent | null>(null);
  const [inspectingAgentId, setInspectingAgentId] = useState<string | null>(null);

  const inspectingAgent = useMemo(
    () => agents?.find((a) => a.id === inspectingAgentId) ?? null,
    [agents, inspectingAgentId]
  );

  const filteredAgents = useMemo(() => {
    const list = agents ?? [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((agent) => {
      if (statusFilter !== 'ALL' && agent.status !== statusFilter) return false;
      if (!q) return true;
      return (
        agent.name.toLowerCase().includes(q) ||
        agent.clientId.toLowerCase().includes(q) ||
        agent.description.toLowerCase().includes(q) ||
        agent.scopes.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [agents, searchQuery, statusFilter]);

  const orgNameMap = useMemo(
    () => new Map(organizations.map((o) => [o.id, o.name])),
    [organizations]
  );
  const roleNameMap = useMemo(() => new Map(roles.map((r) => [r.id, r.name])), [roles]);

  const openCreateDialog = () => {
    setEditingAgent(null);
    setFormOpen(true);
  };

  const openEditDialog = (agent: IamAgent) => {
    setEditingAgent(agent);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Agent Management"
        description="Register non-human service, workflow, automation, and AI agents, assign an organization and roles, and control access lifecycle."
        actions={
          <Button type="button" size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create agent</span>
          </Button>
        }
      />

      {isError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">
                  Unable to load agents
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  {error instanceof Error ? error.message : 'Unexpected API error'}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, client ID, or scope..."
            aria-label="Search agents"
            className="pl-9 text-xs"
          />
        </div>

        <div
          role="group"
          aria-label="Filter agent status"
          className="inline-flex w-fit rounded-lg border border-[#C9D5E8] bg-[#E8EEF6] p-0.5 dark:border-[#30303B] dark:bg-[#18181D]"
        >
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatusFilter(item.value)}
              className={cn(
                'rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                statusFilter === item.value
                  ? 'bg-[#0057FF] text-white dark:bg-white dark:text-zinc-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Agents Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredAgents.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D5DFEE] bg-[#F2F6FC] text-slate-500 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                No agents match your filter
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Adjust your search or create a new agent identity.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Agent</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Scopes</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAgents.map((agent) => {
                  const orgName = orgNameMap.get(agent.organizationId) ?? 'Unassigned';
                  const roleNames = agent.roleIds
                    .map((id) => roleNameMap.get(id))
                    .filter(Boolean);

                  return (
                    <TableRow key={agent.id}>
                      <TableCell>
                        <div className="font-medium whitespace-nowrap text-slate-900 dark:text-white">
                          {agent.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {agent.clientId}
                        </div>
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {TYPE_LABELS[agent.type]}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs text-slate-700 dark:text-slate-200">
                        {orgName}
                      </TableCell>
                      <TableCell className="max-w-[180px] truncate text-xs text-slate-700 dark:text-slate-200">
                        {roleNames.length > 0 ? roleNames.join(', ') : 'No roles'}
                      </TableCell>
                      <TableCell className="max-w-[220px] truncate font-mono text-[11px] text-slate-600 dark:text-slate-300">
                        {agent.scopes.length > 0 ? agent.scopes.join(', ') : 'None'}
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={agent.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setInspectingAgentId(agent.id)}
                            title="View agent details"
                            className="h-8 px-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(agent)}
                            title="Edit agent"
                            className="h-8 px-2 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={toggleStatusMutation.isPending}
                            onClick={() => void toggleStatusMutation.mutateAsync(agent.id)}
                            title={agent.status === 'ACTIVE' ? 'Deactivate agent' : 'Activate agent'}
                            className="h-8 px-2 text-xs"
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{agent.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <AgentFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingAgent={editingAgent}
        organizations={organizations}
        roles={roles}
      />

      <AgentDetailsDrawer
        agent={inspectingAgent}
        onClose={() => setInspectingAgentId(null)}
        organizations={organizations}
        roles={roles}
        onEdit={openEditDialog}
        onToggleStatus={(id) => void toggleStatusMutation.mutateAsync(id)}
        togglingStatus={toggleStatusMutation.isPending}
      />
    </div>
  );
}
