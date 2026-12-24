import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, Building2, KeyRound, RefreshCw, Users } from 'lucide-react';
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
import { useDashboardOverview } from '@/src/identity/hooks/useDashboard';
import { cn } from '@/src/shared/lib/utils';

export function DashboardPage() {
  const { data, isLoading, isFetching, isError, error, refetch } = useDashboardOverview();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Total organizations, users, configured identity providers, and recent authentication activity."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isFetching && 'animate-spin')} aria-hidden="true" />
            <span>Refresh</span>
          </Button>
        }
      />

      {isError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">Unable to load dashboard</p>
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

      {/* 3 Core Summary KPIs */}
      <section aria-label="Directory summary" className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx}>
              <CardContent className="space-y-3 p-5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-7 w-16" />
                <Skeleton className="h-3.5 w-36" />
              </CardContent>
            </Card>
          ))
        ) : (
          <>
            <StatCard
              label="Total organizations"
              value={String(data?.totalOrganizations ?? 0)}
              delta={`${data?.activeOrganizations ?? 0} active`}
              deltaTone="positive"
              subtext="Multi-tenant directories"
              icon={Building2}
            />
            <StatCard
              label="Total users"
              value={String(data?.totalUsers ?? 0)}
              delta={`${data?.activeUsers ?? 0} active`}
              deltaTone="positive"
              subtext="Human identities"
              icon={Users}
            />
            <StatCard
              label="Configured identity providers"
              value={String(data?.configuredProviders ?? 0)}
              delta={`${data?.enabledProviders ?? 0} enabled`}
              deltaTone="neutral"
              subtext="External OAuth connectors"
              icon={KeyRound}
            />
          </>
        )}
      </section>

      {/* Recent Authentication Activity */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div>
            <CardTitle>Recent authentication activity</CardTitle>
            <CardDescription>Latest local login, GitHub OAuth, and protected API events</CardDescription>
          </div>
          <Link
            to="/playground"
            className="inline-flex shrink-0 items-center gap-1 text-xs font-medium whitespace-nowrap text-[#0057FF] transition-colors hover:text-[#0046D5] dark:text-slate-300 dark:hover:text-white"
          >
            <span>Test in Playground</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-5 pt-0">
              {Array.from({ length: 4 }).map((_, idx) => (
                <Skeleton key={idx} className="h-10 w-full" />
              ))}
            </div>
          ) : !data || data.recentAuthActivity.length === 0 ? (
            <div className="border-t border-slate-200 px-5 py-10 text-center text-xs text-slate-500 dark:border-[#282832] dark:text-slate-400">
              No recent authentication events recorded.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Detail</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead className="text-right">Timestamp</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.recentAuthActivity.map((evt) => (
                  <TableRow key={evt.id}>
                    <TableCell className="font-mono text-xs whitespace-nowrap text-slate-900 dark:text-white">
                      {evt.actorEmail}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-slate-700 dark:text-slate-200">
                      {evt.organizationName}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-slate-600 dark:text-slate-300">
                      {evt.provider}
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate text-xs text-slate-600 dark:text-slate-300">
                      {evt.detail}
                    </TableCell>
                    <TableCell>
                      <StatusIndicator status={evt.outcome} />
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs whitespace-nowrap text-slate-500 tabular-nums dark:text-slate-400">
                      {evt.timestamp}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
