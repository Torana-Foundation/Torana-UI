import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, Clock, ExternalLink, Radio, Search } from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatCard } from '@/src/shared/components/common/StatCard';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { DatadogNoticeDialog } from '@/src/connect/components/DatadogNoticeDialog';
import { Button } from '@/src/shared/components/ui/button';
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

export function ConnectObservabilityPage() {
  const { data: apps = [], isLoading } = useConnectApplications();
  const [query, setQuery] = useState('');
  const [datadogTag, setDatadogTag] = useState<string | null>(null);

  const metrics = useMemo(() => {
    const activeApps = apps.filter((a) => a.status !== 'ARCHIVED' && a.status !== 'DRAFT');
    const totalMessages = apps.reduce((sum, a) => sum + a.messagesProcessed24h, 0);
    const avgErrorRate =
      activeApps.length > 0
        ? activeApps.reduce((sum, a) => sum + a.errorRatePercent, 0) / activeApps.length
        : 0;
    const avgLatency =
      activeApps.length > 0
        ? Math.round(activeApps.reduce((sum, a) => sum + a.avgResponseMs, 0) / activeApps.length)
        : 0;
    const otelEnabledCount = apps.filter((a) => a.observability.distributedTracing).length;
    const datadogEnabledCount = apps.filter((a) => a.observability.datadogEnabled).length;

    const buckets = new Map<
      string,
      { time: string; requests: number; errors: number; latencySum: number; count: number; rps: number }
    >();

    for (const app of apps) {
      for (const point of app.metricsSeries) {
        const current = buckets.get(point.time) ?? {
          time: point.time,
          requests: 0,
          errors: 0,
          latencySum: 0,
          count: 0,
          rps: 0,
        };
        current.requests += point.requests;
        current.errors += point.errors;
        current.latencySum += point.avgLatencyMs;
        current.count += 1;
        current.rps += point.throughputRps;
        buckets.set(point.time, current);
      }
    }

    const series = Array.from(buckets.values()).map((b) => ({
      time: b.time,
      requests: b.requests,
      errors: b.errors,
      avgLatencyMs: b.count > 0 ? Math.round(b.latencySum / b.count) : 0,
      throughputRps: Math.round(b.rps * 10) / 10,
    }));

    return {
      totalMessages,
      avgErrorRate,
      avgLatency,
      otelEnabledCount,
      datadogEnabledCount,
      series,
    };
  }, [apps]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.appId.toLowerCase().includes(q) ||
        a.observability.datadogServiceTag.toLowerCase().includes(q) ||
        a.environment.toLowerCase().includes(q)
    );
  }, [apps, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Observability"
        description="Platform-wide telemetry, OpenTelemetry tracing coverage, latency trends, and Datadog APM readiness (placeholder metrics)."
        actions={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setDatadogTag('torana-connect-platform')}
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Datadog overview</span>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Messages (24h)"
          value={metrics.totalMessages.toLocaleString()}
          delta="Simulated"
          deltaTone="neutral"
          subtext={`across ${apps.length} applications`}
          icon={Activity}
        />
        <StatCard
          label="Avg Error Rate"
          value={`${metrics.avgErrorRate.toFixed(2)}%`}
          delta={metrics.avgErrorRate > 1 ? 'Elevated' : 'Within SLO'}
          deltaTone={metrics.avgErrorRate > 1 ? 'warning' : 'positive'}
          subtext="active runtime apps"
          icon={AlertTriangle}
        />
        <StatCard
          label="Avg Response Latency"
          value={`${metrics.avgLatency} ms`}
          delta="p50 mean"
          deltaTone="neutral"
          subtext="Camel route execution"
          icon={Clock}
        />
        <StatCard
          label="Tracing & APM Coverage"
          value={`${metrics.otelEnabledCount}/${apps.length}`}
          delta={`${metrics.datadogEnabledCount} Datadog`}
          deltaTone="positive"
          subtext="OpenTelemetry enabled"
          icon={Radio}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <CardTitle>Aggregate Request Throughput</CardTitle>
            <CardDescription>Combined simulated requests processed across Connect applications.</CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={metrics.series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD6E6" strokeOpacity={0.5} />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1222',
                      border: '1px solid #21365D',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="requests"
                    name="Requests"
                    stroke="#0057FF"
                    strokeWidth={2}
                    fill="#0057FF"
                    fillOpacity={0.14}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <CardTitle>Latency &amp; Error Distribution</CardTitle>
            <CardDescription>Average route latency (ms) and error count per time window.</CardDescription>
          </CardHeader>
          <CardContent className="pt-5">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={metrics.series} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#CBD6E6" strokeOpacity={0.5} />
                  <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0B1222',
                      border: '1px solid #21365D',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="avgLatencyMs" name="Avg Latency (ms)" fill="#0057FF" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="errors" name="Errors" fill="#E11D48" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Application Telemetry Configuration</CardTitle>
            <CardDescription>
              Per-application health probe, OpenTelemetry endpoint, log level, and Datadog service tags.
            </CardDescription>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter applications or tags..."
              className="h-8 pl-8 text-xs"
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Application</TableHead>
                <TableHead>Health</TableHead>
                <TableHead>Signals</TableHead>
                <TableHead>Health Check</TableHead>
                <TableHead>Log Level</TableHead>
                <TableHead className="text-right">24h Volume</TableHead>
                <TableHead className="text-right">Latency</TableHead>
                <TableHead className="text-right">Datadog</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    Loading observability data...
                  </TableCell>
                </TableRow>
              ) : filteredApps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-8 text-center text-xs text-slate-500">
                    No applications match your filter.
                  </TableCell>
                </TableRow>
              ) : (
                filteredApps.map((app) => {
                  const signals = [
                    app.observability.structuredLogging ? 'Logs' : null,
                    app.observability.metricsEnabled ? 'Metrics' : null,
                    app.observability.distributedTracing ? 'OTel' : null,
                  ].filter(Boolean);

                  return (
                    <TableRow key={app.id}>
                      <TableCell>
                        <Link
                          to={`/connect/applications/${app.id}`}
                          className="font-medium text-slate-900 hover:text-[#0057FF] dark:text-white dark:hover:text-white"
                        >
                          {app.name}
                        </Link>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {app.appId} · {app.environment}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={app.health} />
                      </TableCell>
                      <TableCell className="text-xs text-slate-700 dark:text-slate-300">
                        {signals.length > 0 ? signals.join(', ') : 'None'}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        {app.observability.healthCheckPath}
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        {app.observability.logLevel}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                        {app.messagesProcessed24h.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-right font-mono text-xs tabular-nums text-slate-800 dark:text-slate-200">
                        {app.avgResponseMs} ms
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={!app.observability.datadogEnabled}
                          onClick={() => setDatadogTag(app.observability.datadogServiceTag)}
                          className="whitespace-nowrap"
                        >
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                          <span>{app.observability.datadogEnabled ? 'Dashboard' : 'Disabled'}</span>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <DatadogNoticeDialog
        open={Boolean(datadogTag)}
        onOpenChange={(open) => {
          if (!open) setDatadogTag(null);
        }}
        serviceTag={datadogTag ?? 'torana-connect'}
      />
    </div>
  );
}
