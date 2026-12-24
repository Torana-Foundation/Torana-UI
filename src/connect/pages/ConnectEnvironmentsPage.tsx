import { useState } from 'react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useConnectEnvironments } from '@/src/connect/hooks/useConnect';
import type { ConnectEnvironmentName } from '@/src/connect/types/connect';

const ENV_NAMES: ConnectEnvironmentName[] = ['Development', 'QA', 'UAT', 'Production'];

export function ConnectEnvironmentsPage() {
  const { data: environments = [] } = useConnectEnvironments();
  const [leftEnvName, setLeftEnvName] = useState<ConnectEnvironmentName>('QA');
  const [rightEnvName, setRightEnvName] = useState<ConnectEnvironmentName>('Production');

  const leftEnv = environments.find((e) => e.name === leftEnvName);
  const rightEnv = environments.find((e) => e.name === rightEnvName);

  const diffRows =
    leftEnv && rightEnv
      ? [
          { field: 'Branch mapping', left: leftEnv.branchMapping, right: rightEnv.branchMapping },
          { field: 'OpenBao namespace', left: leftEnv.secretNamespace, right: rightEnv.secretNamespace },
          { field: 'Instance count', left: String(leftEnv.instanceCount), right: String(rightEnv.instanceCount) },
          { field: 'JVM heap', left: leftEnv.runtimeConfig.jvmHeap, right: rightEnv.runtimeConfig.jvmHeap },
          { field: 'Max inflight exchanges', left: String(leftEnv.runtimeConfig.maxInflightExchanges), right: String(rightEnv.runtimeConfig.maxInflightExchanges) },
          { field: 'Retry attempts', left: String(leftEnv.runtimeConfig.retryAttempts), right: String(rightEnv.runtimeConfig.retryAttempts) },
          { field: 'Log level', left: leftEnv.runtimeConfig.logLevel, right: rightEnv.runtimeConfig.logLevel },
          { field: 'Datadog enabled', left: leftEnv.observability.datadogEnabled ? 'Yes' : 'No', right: rightEnv.observability.datadogEnabled ? 'Yes' : 'No' },
          { field: 'Tracing sample rate', left: leftEnv.observability.tracingSampleRate, right: rightEnv.observability.tracingSampleRate },
          { field: 'Metrics scrape interval', left: leftEnv.observability.metricsScrapeInterval, right: rightEnv.observability.metricsScrapeInterval },
        ]
      : [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Environments"
        description="Manage Development, QA, UAT, and Production runtime settings, secret namespaces, and configuration drift."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {environments.map((env) => (
          <Card key={env.id}>
            <CardHeader className="border-b border-[#CFD9E8] pb-3 dark:border-[#282832]">
              <div className="flex items-center justify-between gap-2">
                <CardTitle>{env.name}</CardTitle>
                <StatusIndicator status={env.deploymentStatus} />
              </div>
              <CardDescription>{env.cluster}</CardDescription>
            </CardHeader>
            <CardContent className="p-4">
              <dl className="space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">Branch</dt>
                  <dd className="font-mono text-slate-900 dark:text-white">{env.branchMapping}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">Secret namespace</dt>
                  <dd className="font-mono text-[#0057FF] dark:text-zinc-200">{env.secretNamespace}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">Instances</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-white">{env.instanceCount}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">JVM heap</dt>
                  <dd className="font-mono text-slate-900 dark:text-white">{env.runtimeConfig.jvmHeap}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-slate-500 dark:text-slate-400">Tracing rate</dt>
                  <dd className="font-mono tabular-nums text-slate-900 dark:text-white">{env.observability.tracingSampleRate}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Configuration Diff Table */}
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Environment Configuration Diff</CardTitle>
            <CardDescription>Compare runtime, security namespace, and observability settings side by side.</CardDescription>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select
              aria-label="Source environment"
              value={leftEnvName}
              onChange={(e) => setLeftEnvName(e.target.value as ConnectEnvironmentName)}
              className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
            >
              {ENV_NAMES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
            <span className="text-slate-400">vs</span>
            <select
              aria-label="Target environment"
              value={rightEnvName}
              onChange={(e) => setRightEnvName(e.target.value as ConnectEnvironmentName)}
              className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
            >
              {ENV_NAMES.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Setting</TableHead>
                <TableHead>{leftEnvName}</TableHead>
                <TableHead>{rightEnvName}</TableHead>
                <TableHead>Diff</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {diffRows.map((row) => {
                const differs = row.left !== row.right;
                return (
                  <TableRow key={row.field}>
                    <TableCell className="font-medium text-slate-900 dark:text-white">{row.field}</TableCell>
                    <TableCell className="font-mono text-xs">{row.left}</TableCell>
                    <TableCell className="font-mono text-xs">{row.right}</TableCell>
                    <TableCell className="text-xs font-medium">
                      {differs ? (
                        <span className="text-amber-600 dark:text-amber-400">Different</span>
                      ) : (
                        <span className="text-slate-400">Identical</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
