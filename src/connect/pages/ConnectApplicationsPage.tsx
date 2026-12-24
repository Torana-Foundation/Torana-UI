import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Archive, ArrowUpDown, ExternalLink, Plus, Rocket, RotateCcw, Search } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { ConfirmActionDialog } from '@/src/shared/components/common/ConfirmActionDialog';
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
import { useAuth } from '@/src/auth/context/AuthContext';
import {
  useConnectApplications,
  useTriggerConnectDeployment,
  useUpdateConnectAppStatus,
} from '@/src/connect/hooks/useConnect';
import { cn } from '@/src/shared/lib/utils';
import type {
  ConnectApplication,
  ConnectAppStatus,
  ConnectEnvironmentName,
} from '@/src/connect/types/connect';

type StatusFilter = 'ALL' | ConnectAppStatus;
type EnvFilter = 'ALL' | ConnectEnvironmentName;
type SortKey = 'name' | 'status' | 'environment' | 'lastUpdatedAt';

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'PROVISIONING', label: 'Provisioning' },
  { value: 'DRAFT', label: 'Draft' },
  { value: 'FAILED', label: 'Failed' },
  { value: 'ARCHIVED', label: 'Archived' },
];

const ENV_FILTERS: EnvFilter[] = ['ALL', 'Development', 'QA', 'UAT', 'Production'];

export function ConnectApplicationsPage() {
  const navigate = useNavigate();
  const { operator } = useAuth();
  const { data: apps = [], isLoading } = useConnectApplications();
  const statusMutation = useUpdateConnectAppStatus();
  const deployMutation = useTriggerConnectDeployment();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [envFilter, setEnvFilter] = useState<EnvFilter>('ALL');
  const [sortKey, setSortKey] = useState<SortKey>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [confirmState, setConfirmState] = useState<{
    type: 'archive' | 'restore' | 'deploy';
    app: ConnectApplication;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const filteredApps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = apps.filter((app) => {
      if (statusFilter !== 'ALL' && app.status !== statusFilter) return false;
      if (envFilter !== 'ALL' && app.environment !== envFilter) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.appId.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.runtimeTechnology.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      const av = String(a[sortKey] ?? '').toLowerCase();
      const bv = String(b[sortKey] ?? '').toLowerCase();
      const cmp = av.localeCompare(bv);
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [apps, searchQuery, statusFilter, envFilter, sortKey, sortDir]);

  const handleConfirm = async () => {
    if (!confirmState) return;
    const actor = operator?.email ?? 'operator@torana.io';
    if (confirmState.type === 'archive') {
      await statusMutation.mutateAsync({ appId: confirmState.app.id, status: 'ARCHIVED', actor });
      setNotice(`Archived ${confirmState.app.name} (simulated).`);
    } else if (confirmState.type === 'restore') {
      await statusMutation.mutateAsync({ appId: confirmState.app.id, status: 'DRAFT', actor });
      setNotice(`Restored ${confirmState.app.name} to Draft (simulated).`);
    } else {
      await deployMutation.mutateAsync({
        appId: confirmState.app.id,
        environment: confirmState.app.environment,
        version: confirmState.app.currentVersion,
        action: 'DEPLOY',
        actor,
      });
      setNotice(`Deployed ${confirmState.app.name} v${confirmState.app.currentVersion} to ${confirmState.app.environment} (simulated).`);
    }
    setConfirmState(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description="Create, search, filter, and manage Apache Camel integration applications across environments."
        actions={
          <Button asChild size="sm">
            <Link to="/connect/applications/new">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create application</span>
            </Link>
          </Button>
        }
      />

      {notice && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100"
        >
          <span>{notice}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)} className="h-6 px-2 text-xs">
            Dismiss
          </Button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <Input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, ID, or runtime..."
              aria-label="Search applications"
              className="h-8 pl-8 text-xs"
            />
          </div>

          <select
            aria-label="Filter by environment"
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value as EnvFilter)}
            className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
          >
            {ENV_FILTERS.map((env) => (
              <option key={env} value={env}>
                {env === 'ALL' ? 'All environments' : env}
              </option>
            ))}
          </select>
        </div>

        <div
          role="group"
          aria-label="Filter applications by status"
          className="inline-flex flex-wrap items-center rounded-md border border-[#C2CFE3] bg-[#E5ECF6] p-0.5 dark:border-[#30303B] dark:bg-[#141418]"
        >
          {STATUS_FILTERS.map((item) => {
            const active = statusFilter === item.value;
            return (
              <button
                key={item.value}
                type="button"
                onClick={() => setStatusFilter(item.value)}
                className={cn(
                  'rounded px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'bg-[#0057FF] text-white dark:bg-white dark:text-zinc-950'
                    : 'text-slate-700 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Applications Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-5">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : filteredApps.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                No applications match your filters
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Try clearing your search or create a new Apache Camel integration application.
              </p>
              <Button asChild size="sm">
                <Link to="/connect/applications/new">
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create application</span>
                </Link>
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>
                    <button
                      type="button"
                      onClick={() => toggleSort('name')}
                      className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                    >
                      <span>Application</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </TableHead>
                  <TableHead>Runtime &amp; Repo</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>
                    <button
                      type="button"
                      onClick={() => toggleSort('environment')}
                      className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                    >
                      <span>Environment</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </TableHead>
                  <TableHead>
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                    >
                      <span>Status</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </TableHead>
                  <TableHead>Health</TableHead>
                  <TableHead>
                    <button
                      type="button"
                      onClick={() => toggleSort('lastUpdatedAt')}
                      className="inline-flex items-center gap-1 hover:text-slate-950 dark:hover:text-white"
                    >
                      <span>Updated</span>
                      <ArrowUpDown className="h-3 w-3" aria-hidden="true" />
                    </button>
                  </TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredApps.map((app) => (
                  <TableRow
                    key={app.id}
                    onClick={() => navigate(`/connect/applications/${app.id}`)}
                    className="cursor-pointer"
                  >
                    <TableCell className="max-w-[260px]">
                      <div className="font-medium text-slate-900 dark:text-white">{app.name}</div>
                      <div className="font-mono text-[11px] text-[#0057FF] dark:text-zinc-300">
                        {app.appId}
                      </div>
                      <div className="mt-0.5 truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {app.description}
                      </div>
                    </TableCell>
                    <TableCell className="text-xs">
                      <div className="whitespace-nowrap text-slate-800 dark:text-slate-200">
                        Camel {app.camelVersion} · Java {app.javaVersion}
                      </div>
                      <div className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {app.githubOrg}/{app.repositoryName}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs whitespace-nowrap">
                      {app.currentVersion}
                    </TableCell>
                    <TableCell className="text-xs whitespace-nowrap">{app.environment}</TableCell>
                    <TableCell>
                      <StatusIndicator status={app.status} />
                    </TableCell>
                    <TableCell>
                      <StatusIndicator status={app.health} />
                    </TableCell>
                    <TableCell className="font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums dark:text-slate-300">
                      {app.lastUpdatedAt}
                    </TableCell>
                    <TableCell className="text-right">
                      <div
                        className="flex items-center justify-end gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/connect/applications/${app.id}`)}
                          title="Open workspace"
                        >
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Open</span>
                        </Button>
                        {app.status !== 'ARCHIVED' && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmState({ type: 'deploy', app })}
                            title="Deploy application"
                          >
                            <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        )}
                        {app.status === 'ARCHIVED' ? (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmState({ type: 'restore', app })}
                            title="Restore to Draft"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setConfirmState({ type: 'archive', app })}
                            title="Archive application"
                          >
                            <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <ConfirmActionDialog
        open={confirmState !== null}
        onOpenChange={(open) => !open && setConfirmState(null)}
        title={
          confirmState?.type === 'archive'
            ? 'Archive integration application'
            : confirmState?.type === 'restore'
              ? 'Restore application to Draft'
              : 'Deploy integration application'
        }
        description={
          confirmState?.type === 'archive'
            ? 'Archiving marks the application inactive in placeholder mode without deleting its repository history.'
            : confirmState?.type === 'restore'
              ? 'This returns the archived application to Draft status for further configuration.'
              : 'Simulated deployment — updates deployment history and active runtime metadata locally.'
        }
        confirmLabel={
          confirmState?.type === 'archive'
            ? 'Archive'
            : confirmState?.type === 'restore'
              ? 'Restore'
              : 'Confirm deploy'
        }
        destructive={confirmState?.type === 'archive'}
        pending={statusMutation.isPending || deployMutation.isPending}
        details={
          confirmState
            ? [
                { label: 'Application', value: confirmState.app.appId },
                { label: 'Version', value: confirmState.app.currentVersion },
                { label: 'Environment', value: confirmState.app.environment },
              ]
            : []
        }
        onConfirm={() => void handleConfirm()}
      />
    </div>
  );
}
