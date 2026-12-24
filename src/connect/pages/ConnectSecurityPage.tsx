import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowUpRight, KeyRound, Search, ShieldCheck, ShieldOff } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatCard } from '@/src/shared/components/common/StatCard';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useConnectApplications } from '@/src/connect/hooks/useConnect';

export function ConnectSecurityPage() {
  const { data: apps = [], isLoading } = useConnectApplications();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'CONFIGURED' | 'NEEDS_SETUP' | 'DISABLED'>('ALL');

  const summary = useMemo(() => {
    const configured = apps.filter((a) => a.security.connectionStatus === 'CONFIGURED').length;
    const needsSetup = apps.filter((a) => a.security.connectionStatus === 'NEEDS_SETUP').length;
    const disabled = apps.filter((a) => a.security.connectionStatus === 'DISABLED').length;
    const totalScopes = new Set(apps.flatMap((a) => a.security.scopes)).size;
    return { configured, needsSetup, disabled, totalScopes };
  }, [apps]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      if (statusFilter !== 'ALL' && app.security.connectionStatus !== statusFilter) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.appId.toLowerCase().includes(q) ||
        app.security.serviceIdentity.toLowerCase().includes(q) ||
        app.security.oauthClientId.toLowerCase().includes(q) ||
        app.security.scopes.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [apps, query, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Identity & Authentication"
        description="Cross-application Torana Identity integration, OAuth2 service principals, scopes, and RS256 token signing policies."
        actions={
          <Link
            to="/jwks-hub"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#C2CFE3] bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-[#EFF4FB] whitespace-nowrap dark:border-[#30303B] dark:bg-[#18181D] dark:text-slate-100 dark:hover:bg-[#24242C]"
          >
            <KeyRound className="h-3.5 w-3.5 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <span>Open JWKS Hub</span>
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Identity Configured"
          value={String(summary.configured)}
          delta={`${apps.length > 0 ? Math.round((summary.configured / apps.length) * 100) : 0}%`}
          deltaTone="positive"
          subtext={`of ${apps.length} applications`}
          icon={ShieldCheck}
        />
        <StatCard
          label="Needs Setup"
          value={String(summary.needsSetup)}
          delta={summary.needsSetup > 0 ? 'Action needed' : 'Clear'}
          deltaTone={summary.needsSetup > 0 ? 'warning' : 'positive'}
          subtext="pending client registration"
          icon={AlertCircle}
        />
        <StatCard
          label="Identity Disabled"
          value={String(summary.disabled)}
          delta="Local / legacy"
          deltaTone="neutral"
          subtext="not enforced"
          icon={ShieldOff}
        />
        <StatCard
          label="Distinct OAuth Scopes"
          value={String(summary.totalScopes)}
          delta="RS256"
          deltaTone="neutral"
          subtext="issued by Torana Identity"
          icon={KeyRound}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Service Identity Bindings</CardTitle>
            <CardDescription>
              Simulated placeholder bindings mapped to Torana Identity service principals and OAuth2 client IDs.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search app, client ID, scope..."
                className="h-8 pl-8 text-xs"
              />
            </div>
            <select
              aria-label="Filter by identity status"
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as 'ALL' | 'CONFIGURED' | 'NEEDS_SETUP' | 'DISABLED')
              }
              className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
            >
              <option value="ALL">All statuses</option>
              <option value="CONFIGURED">Configured</option>
              <option value="NEEDS_SETUP">Needs setup</option>
              <option value="DISABLED">Disabled</option>
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Service Identity</TableHead>
                <TableHead>OAuth2 Client ID</TableHead>
                <TableHead>Grant Types</TableHead>
                <TableHead>Scopes &amp; Permissions</TableHead>
                <TableHead>Token Policy</TableHead>
                <TableHead className="text-right">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    Loading security bindings...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    No identity bindings match your criteria.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((app) => (
                  <TableRow key={app.id}>
                    <TableCell className="align-top">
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
                    <TableCell className="align-top">
                      <StatusIndicator status={app.security.connectionStatus} />
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs text-slate-700 dark:text-slate-300">
                      {app.security.serviceIdentity || 'Unassigned'}
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs text-slate-700 dark:text-slate-300">
                      {app.security.oauthClientId || 'Not provisioned'}
                    </TableCell>
                    <TableCell className="align-top font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      {app.security.grantTypes.length > 0 ? app.security.grantTypes.join(', ') : 'None'}
                    </TableCell>
                    <TableCell className="align-top text-[11px] text-slate-600 dark:text-slate-300">
                      <div className="font-mono text-slate-800 dark:text-slate-200">
                        {app.security.scopes.length > 0 ? app.security.scopes.join(', ') : 'No scopes'}
                      </div>
                      {app.security.permissions.length > 0 && (
                        <div className="mt-0.5 text-slate-500 dark:text-slate-400">
                          {app.security.permissions.join(', ')}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      {app.security.tokenAlgorithm} · {app.security.tokenExpirySeconds}s
                    </TableCell>
                    <TableCell className="align-top text-right">
                      <Link
                        to={`/connect/applications/${app.id}`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0057FF] hover:underline whitespace-nowrap dark:text-zinc-300"
                      >
                        <span>Workspace</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
