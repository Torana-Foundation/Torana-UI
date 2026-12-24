import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, RotateCw, Search, ShieldAlert } from 'lucide-react';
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

export function ConnectSecretsPage() {
  const { data: apps = [], isLoading } = useConnectApplications();
  const [query, setQuery] = useState('');
  const [namespaceFilter, setNamespaceFilter] = useState('ALL');

  const allMappings = useMemo(
    () =>
      apps.flatMap((app) =>
        app.secretMappings.map((mapping) => ({
          ...mapping,
          appRecordId: app.id,
          appId: app.appId,
          appName: app.name,
          environment: app.environment,
        }))
      ),
    [apps]
  );

  const namespaces = useMemo(
    () => Array.from(new Set(allMappings.map((m) => m.namespace))).sort(),
    [allMappings]
  );

  const summary = useMemo(() => {
    const configured = allMappings.filter((m) => m.status === 'CONFIGURED').length;
    const pending = allMappings.filter((m) => m.status === 'PENDING').length;
    const avgRotation =
      allMappings.length > 0
        ? Math.round(allMappings.reduce((sum, m) => sum + m.rotationIntervalDays, 0) / allMappings.length)
        : 0;
    return { total: allMappings.length, configured, pending, avgRotation };
  }, [allMappings]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allMappings.filter((m) => {
      if (namespaceFilter !== 'ALL' && m.namespace !== namespaceFilter) return false;
      if (!q) return true;
      return (
        m.envKey.toLowerCase().includes(q) ||
        m.vaultPath.toLowerCase().includes(q) ||
        m.appName.toLowerCase().includes(q) ||
        m.accessPolicy.toLowerCase().includes(q)
      );
    });
  }, [allMappings, query, namespaceFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Secrets Management"
        description="OpenBao secret path references, namespaces, access policies, and rotation schedules across Connect applications."
      />

      <div
        role="note"
        className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950 dark:border-amber-800/60 dark:bg-amber-950/35 dark:text-amber-100"
      >
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-semibold">Metadata only:</span> Torana Connect never fetches, stores, or displays actual secret values in the browser. Only OpenBao namespace references, vault paths, policies, and rotation schedules are shown here (placeholder data).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Secret References"
          value={String(summary.total)}
          delta={`${namespaces.length} namespaces`}
          deltaTone="neutral"
          subtext="mapped across apps"
          icon={Lock}
        />
        <StatCard
          label="Configured Paths"
          value={String(summary.configured)}
          delta="Synced"
          deltaTone="positive"
          subtext="OpenBao policy bound"
          icon={CheckCircle2}
        />
        <StatCard
          label="Pending Bindings"
          value={String(summary.pending)}
          delta={summary.pending > 0 ? 'Review' : 'Clear'}
          deltaTone={summary.pending > 0 ? 'warning' : 'positive'}
          subtext="awaiting vault setup"
          icon={ShieldAlert}
        />
        <StatCard
          label="Avg Rotation Cadence"
          value={`${summary.avgRotation}d`}
          delta="Policy target"
          deltaTone="neutral"
          subtext="days between rotations"
          icon={RotateCw}
        />
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 lg:flex-row lg:items-center lg:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>OpenBao Secret Reference Registry</CardTitle>
            <CardDescription>
              Environment variable keys bound to OpenBao vault paths without exposing secret payloads.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search key, path, policy..."
                className="h-8 pl-8 text-xs"
              />
            </div>
            <select
              aria-label="Filter by OpenBao namespace"
              value={namespaceFilter}
              onChange={(e) => setNamespaceFilter(e.target.value)}
              className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
            >
              <option value="ALL">All namespaces</option>
              {namespaces.map((ns) => (
                <option key={ns} value={ns}>
                  {ns}
                </option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Env Key</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Namespace</TableHead>
                <TableHead>Vault Path</TableHead>
                <TableHead>Access Policy</TableHead>
                <TableHead>Rotation</TableHead>
                <TableHead>Last Rotated</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    Loading secret references...
                  </TableCell>
                </TableRow>
              ) : filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    No secret references match your filter.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((item) => (
                  <TableRow key={`${item.appRecordId}-${item.id}`}>
                    <TableCell className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                      {item.envKey}
                    </TableCell>
                    <TableCell>
                      <Link
                        to={`/connect/applications/${item.appRecordId}`}
                        className="text-xs font-medium text-slate-800 hover:text-[#0057FF] dark:text-slate-200 dark:hover:text-white"
                      >
                        {item.appName}
                      </Link>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {item.environment}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {item.namespace}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-amber-700 dark:text-amber-300">
                      {item.vaultPath}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {item.accessPolicy}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums text-slate-700 dark:text-slate-300">
                      Every {item.rotationIntervalDays}d
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {new Date(item.lastRotatedAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <StatusIndicator status={item.status} />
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
