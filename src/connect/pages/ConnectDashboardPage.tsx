import { Link } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  AppWindow,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Plus,
  Rocket,
  Server,
  Workflow,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatCard } from '@/src/shared/components/common/StatCard';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useConnectDashboard } from '@/src/connect/hooks/useConnect';

const ACTIVITY_LABELS: Record<string, string> = {
  APP_CREATED: 'App creation',
  REPO_PUBLISHED: 'Repository',
  PIPELINE_RUN: 'Pipeline',
  DEPLOYMENT: 'Deployment',
  CONFIG_CHANGED: 'Configuration',
};

export function ConnectDashboardPage() {
  const { data, isLoading } = useConnectDashboard();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Connect Dashboard"
        description="Overview of Apache Camel integration applications, health status, deployments, and platform activity."
        actions={
          <Button asChild size="sm">
            <Link to="/connect/applications/new">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Create application</span>
            </Link>
          </Button>
        }
      />

      {/* 6 KPI Cards */}
      {isLoading || !data ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
          <StatCard
            label="Total applications"
            value={String(data.totalApps)}
            delta="Camel apps"
            deltaTone="neutral"
            subtext="All lifecycle states"
            icon={AppWindow}
          />
          <StatCard
            label="Running applications"
            value={String(data.runningApps)}
            delta="Active"
            deltaTone="positive"
            subtext="Serving traffic"
            icon={CheckCircle2}
          />
          <StatCard
            label="Failed applications"
            value={String(data.failedApps)}
            delta={data.failedApps > 0 ? 'Attention' : 'Nominal'}
            deltaTone={data.failedApps > 0 ? 'warning' : 'positive'}
            subtext="Require triage"
            icon={AlertCircle}
          />
          <StatCard
            label="Pending deployments"
            value={String(data.pendingDeployments)}
            delta="Queue"
            deltaTone={data.pendingDeployments > 0 ? 'warning' : 'neutral'}
            subtext="Pending or running"
            icon={Clock}
          />
          <StatCard
            label="Active routes"
            value={String(data.activeRoutes)}
            delta="Camel DSL"
            deltaTone="positive"
            subtext="Healthy routes"
            icon={Workflow}
          />
          <StatCard
            label="Messages processed"
            value={
              data.totalMessagesProcessed >= 1_000_000
                ? `${(data.totalMessagesProcessed / 1_000_000).toFixed(2)}M`
                : data.totalMessagesProcessed.toLocaleString()
            }
            delta="24h"
            deltaTone="neutral"
            subtext="Across active apps"
            icon={Activity}
          />
        </div>
      )}

      {/* Quick Actions Strip */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Link
          to="/connect/applications/new"
          className="torana-card-interactive group flex items-center justify-between rounded-xl border border-[#D5DFEE] bg-white/95 px-4 py-3.5 text-sm font-medium text-slate-900 hover:-translate-y-0.5 hover:border-[#0057FF]/60 hover:bg-white dark:border-[#282832] dark:bg-[#18181D]/92 dark:text-white dark:hover:border-zinc-500"
        >
          <span className="inline-flex items-center gap-2.5">
            <Plus className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <span>Create application</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0057FF] dark:group-hover:text-white" aria-hidden="true" />
        </Link>
        <Link
          to="/connect/applications"
          className="torana-card-interactive group flex items-center justify-between rounded-xl border border-[#D5DFEE] bg-white/95 px-4 py-3.5 text-sm font-medium text-slate-900 hover:-translate-y-0.5 hover:border-[#0057FF]/60 hover:bg-white dark:border-[#282832] dark:bg-[#18181D]/92 dark:text-white dark:hover:border-zinc-500"
        >
          <span className="inline-flex items-center gap-2.5">
            <AppWindow className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <span>View applications</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0057FF] dark:group-hover:text-white" aria-hidden="true" />
        </Link>
        <Link
          to="/connect/environments"
          className="torana-card-interactive group flex items-center justify-between rounded-xl border border-[#D5DFEE] bg-white/95 px-4 py-3.5 text-sm font-medium text-slate-900 hover:-translate-y-0.5 hover:border-[#0057FF]/60 hover:bg-white dark:border-[#282832] dark:bg-[#18181D]/92 dark:text-white dark:hover:border-zinc-500"
        >
          <span className="inline-flex items-center gap-2.5">
            <Server className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <span>Configure environment</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0057FF] dark:group-hover:text-white" aria-hidden="true" />
        </Link>
        <Link
          to="/connect/deployments"
          className="torana-card-interactive group flex items-center justify-between rounded-xl border border-[#D5DFEE] bg-white/95 px-4 py-3.5 text-sm font-medium text-slate-900 hover:-translate-y-0.5 hover:border-[#0057FF]/60 hover:bg-white dark:border-[#282832] dark:bg-[#18181D]/92 dark:text-white dark:hover:border-zinc-500"
        >
          <span className="inline-flex items-center gap-2.5">
            <Rocket className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <span>View deployments</span>
          </span>
          <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#0057FF] dark:group-hover:text-white" aria-hidden="true" />
        </Link>
      </div>

      {/* Application Health & Recent Activity */}
      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <div>
              <CardTitle>Application Health</CardTitle>
              <CardDescription>
                Live lifecycle status and health probes across registered integration applications.
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/connect/applications">All apps</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading || !data ? (
              <div className="space-y-2 p-5">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Application</TableHead>
                    <TableHead>Runtime</TableHead>
                    <TableHead>Environment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Last deployment</TableHead>
                    <TableHead>Health</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.applications.map((app) => (
                    <TableRow key={app.id}>
                      <TableCell>
                        <Link
                          to={`/connect/applications/${app.id}`}
                          className="font-medium text-slate-900 hover:text-[#0057FF] dark:text-white dark:hover:text-white"
                        >
                          {app.name}
                        </Link>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {app.appId}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap">
                        Camel {app.camelVersion}
                      </TableCell>
                      <TableCell className="text-xs whitespace-nowrap">{app.environment}</TableCell>
                      <TableCell>
                        <StatusIndicator status={app.status} />
                      </TableCell>
                      <TableCell className="font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums dark:text-slate-300">
                        {app.lastDeploymentAt ?? 'Never deployed'}
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={app.health} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
              Simulated application, repository, pipeline, deployment, and configuration events.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {isLoading || !data ? (
              <div className="space-y-2 p-5">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : (
              <ul className="divide-y divide-[#DCE4F0] dark:divide-[#282832]">
                {data.recentActivity.slice(0, 7).map((event) => (
                  <li key={event.id} className="space-y-1 px-5 py-3.5 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {event.title}
                      </span>
                      <StatusIndicator status={event.outcome} />
                    </div>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>{ACTIVITY_LABELS[event.type] ?? event.type}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{event.actor}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{event.timestamp}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
