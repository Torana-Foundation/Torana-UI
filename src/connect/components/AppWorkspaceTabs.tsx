import { useState } from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  Activity,
  ExternalLink,
  KeyRound,
  Lock,
  Plus,
  Rocket,
  RotateCcw,
  Save,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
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
import type {
  ConnectApplication,
  ConnectConfigProperty,
  ConnectDeployment,
} from '@/src/connect/types/connect';

const SELECT_CLASS =
  'h-9 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white';

export function WorkspaceConfigTab({
  app,
  onSave,
  isSaving,
}: {
  app: ConnectApplication;
  onSave: (props: ConnectConfigProperty[]) => Promise<void>;
  isSaving: boolean;
}) {
  const [rows, setRows] = useState<ConnectConfigProperty[]>(app.properties);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState<ConnectConfigProperty['category']>('property');
  const [newSensitive, setNewSensitive] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleAdd = () => {
    if (!newKey.trim()) return;
    setRows((prev) => [
      ...prev,
      {
        key: newKey.trim(),
        value: newSensitive ? `openbao://${app.security.secretNamespace}/${app.appId}#${newKey.trim().toLowerCase()}` : newValue.trim(),
        category: newCategory,
        sensitive: newSensitive,
        description: newSensitive ? 'Secret reference managed in OpenBao' : 'Custom configuration entry',
      },
    ]);
    setNewKey('');
    setNewValue('');
    setNewSensitive(false);
  };

  const handleSave = async () => {
    await onSave(rows);
    setSavedMsg('Configuration saved in placeholder state.');
    setTimeout(() => setSavedMsg(null), 2500);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Application Properties, Environment Variables &amp; Overrides</CardTitle>
            <CardDescription>
              Sensitive entries are stored exclusively as OpenBao references and are never shown in plain text.
            </CardDescription>
          </div>
          <Button type="button" size="sm" onClick={() => void handleSave()} disabled={isSaving}>
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save changes</span>
          </Button>
        </CardHeader>
        <CardContent className="space-y-4 p-0">
          {savedMsg && (
            <div className="mx-5 mt-4 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100">
              {savedMsg}
            </div>
          )}

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Key</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Value / Reference</TableHead>
                <TableHead>Env Overrides</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-xs text-slate-500">
                    No properties configured yet. Add one below.
                  </TableCell>
                </TableRow>
              ) : (
                rows.map((prop, idx) => (
                  <TableRow key={`${prop.key}-${idx}`}>
                    <TableCell className="align-top">
                      <div className="flex items-center gap-1.5 font-mono text-xs font-medium text-slate-900 dark:text-white">
                        {prop.sensitive && <Lock className="h-3 w-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />}
                        <span>{prop.key}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {prop.description}
                      </div>
                    </TableCell>
                    <TableCell className="align-top font-mono text-xs text-slate-600 dark:text-slate-300">
                      {prop.sensitive ? `${prop.category} (secret ref)` : prop.category}
                    </TableCell>
                    <TableCell className="align-top">
                      {prop.sensitive ? (
                        <span className="font-mono text-xs text-amber-700 dark:text-amber-300">
                          {prop.value}
                        </span>
                      ) : (
                        <Input
                          value={prop.value}
                          onChange={(e) => {
                            const val = e.target.value;
                            setRows((prev) => prev.map((r, i) => (i === idx ? { ...r, value: val } : r)));
                          }}
                          className="h-8 max-w-xs font-mono text-xs"
                        />
                      )}
                    </TableCell>
                    <TableCell className="align-top text-[11px] text-slate-600 dark:text-slate-300">
                      {prop.environmentOverrides ? (
                        <div className="space-y-0.5 font-mono">
                          {Object.entries(prop.environmentOverrides).map(([env, val]) => (
                            <div key={env}>
                              <span className="text-slate-400">{env}:</span> {val}
                            </div>
                          ))}
                        </div>
                      ) : (
                        'Shared'
                      )}
                    </TableCell>
                    <TableCell className="align-top text-right">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                        title="Remove property"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-slate-400 hover:text-rose-500" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          <div className="border-t border-[#CFD9E8] p-5 dark:border-[#282832]">
            <div className="mb-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100">
              Add Configuration Entry
            </div>
            <div className="grid gap-2.5 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <Input
                  placeholder="KEY_NAME or prop.name"
                  value={newKey}
                  onChange={(e) => setNewKey(e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <div className="sm:col-span-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as ConnectConfigProperty['category'])}
                  className={`${SELECT_CLASS} w-full`}
                >
                  <option value="property">property</option>
                  <option value="env">env</option>
                  <option value="runtime">runtime</option>
                  <option value="endpoint">endpoint</option>
                </select>
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder={newSensitive ? 'Auto-mapped to OpenBao path' : 'Value'}
                  value={newValue}
                  onChange={(e) => setNewValue(e.target.value)}
                  disabled={newSensitive}
                  className="font-mono text-xs"
                />
              </div>
              <div className="flex items-center justify-between gap-2 sm:col-span-3">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={newSensitive}
                    onChange={(e) => setNewSensitive(e.target.checked)}
                    className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                  />
                  <span>Secret</span>
                </label>
                <Button type="button" variant="outline" size="sm" onClick={handleAdd}>
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add</span>
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function WorkspaceSecurityTab({ app }: { app: ConnectApplication }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <CardTitle>Torana Identity Integration</CardTitle>
            </div>
            <StatusIndicator status={app.security.connectionStatus} />
          </div>
          <CardDescription>
            Service principal, OAuth2 client configuration, and RS256 token signing status.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-5">
          <dl className="divide-y divide-[#DCE4F0] text-xs dark:divide-[#282832]">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Integration enabled</dt>
              <dd className="font-medium text-slate-900 dark:text-white">
                {app.security.toranaIdentityEnabled ? 'Yes' : 'No'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Service identity</dt>
              <dd className="font-mono text-slate-900 dark:text-white">{app.security.serviceIdentity}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">OAuth2 Client ID</dt>
              <dd className="font-mono text-[#0057FF] dark:text-zinc-200">{app.security.oauthClientId}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Grant types</dt>
              <dd className="font-mono text-slate-800 dark:text-slate-200">
                {app.security.grantTypes.join(', ') || 'None'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-500 dark:text-slate-400">Token algorithm &amp; TTL</dt>
              <dd className="font-mono text-slate-800 tabular-nums dark:text-slate-200">
                {app.security.tokenAlgorithm} · {app.security.tokenExpirySeconds}s
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <CardTitle>Permissions &amp; Scopes</CardTitle>
          </div>
          <CardDescription>
            Authorized OAuth2 scopes and integration permissions assigned to this service identity.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 p-5 text-xs">
          <div>
            <div className="font-semibold text-slate-800 dark:text-slate-100">OAuth2 Scopes</div>
            {app.security.scopes.length === 0 ? (
              <p className="mt-1 text-slate-500">No scopes assigned.</p>
            ) : (
              <div className="mt-2 divide-y divide-[#DCE4F0] dark:divide-[#282832]">
                {app.security.scopes.map((scope) => (
                  <div key={scope} className="py-1.5 font-mono text-slate-800 dark:text-slate-200">
                    {scope}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="border-t border-[#DCE4F0] pt-4 dark:border-[#282832]">
            <div className="font-semibold text-slate-800 dark:text-slate-100">Platform Permissions</div>
            {app.security.permissions.length === 0 ? (
              <p className="mt-1 text-slate-500">No explicit permissions bound.</p>
            ) : (
              <div className="mt-2 divide-y divide-[#DCE4F0] dark:divide-[#282832]">
                {app.security.permissions.map((perm) => (
                  <div key={perm} className="py-1.5 font-mono text-slate-800 dark:text-slate-200">
                    {perm}
                  </div>
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function WorkspaceSecretsTab({ app }: { app: ConnectApplication }) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <CardTitle>OpenBao Secrets Management (Placeholder)</CardTitle>
            <StatusIndicator status={app.security.openBaoStatus} />
          </div>
          <CardDescription className="mt-1">
            Namespace <span className="font-mono text-slate-800 dark:text-slate-200">{app.security.secretNamespace}</span> · Actual secret values are never retrieved or displayed in the browser.
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {app.secretMappings.length === 0 ? (
          <div className="px-6 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
            No OpenBao secret mappings registered for this application.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Env Variable</TableHead>
                <TableHead>OpenBao Secret Path</TableHead>
                <TableHead>Namespace</TableHead>
                <TableHead>Access Policy</TableHead>
                <TableHead>Rotation</TableHead>
                <TableHead>Last Rotated</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {app.secretMappings.map((m) => (
                <TableRow key={m.id}>
                  <TableCell className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                    {m.envKey}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-[#0057FF] dark:text-zinc-200">
                    {m.vaultPath}
                  </TableCell>
                  <TableCell className="font-mono text-xs">{m.namespace}</TableCell>
                  <TableCell className="font-mono text-xs">{m.accessPolicy}</TableCell>
                  <TableCell className="font-mono text-xs tabular-nums">
                    Every {m.rotationIntervalDays}d
                  </TableCell>
                  <TableCell className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                    {m.lastRotatedAt}
                  </TableCell>
                  <TableCell>
                    <StatusIndicator status={m.status} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}

export function WorkspaceObservabilityTab({ app }: { app: ConnectApplication }) {
  const [datadogOpen, setDatadogOpen] = useState(false);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Request count (24h)</div>
            <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {app.messagesProcessed24h.toLocaleString()}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Error rate</div>
            <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {app.errorRatePercent.toFixed(2)}%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Avg response time</div>
            <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {app.avgResponseMs} ms
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">Throughput</div>
            <div className="mt-1 font-display text-2xl font-semibold text-slate-900 tabular-nums dark:text-white">
              {app.throughputRps.toFixed(1)} req/s
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-3 dark:border-[#282832]">
            <CardTitle>Request Volume (24h simulated)</CardTitle>
          </CardHeader>
          <CardContent className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={app.metricsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Area type="monotone" dataKey="requests" stroke="#0057FF" fill="#0057FF" fillOpacity={0.14} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-3 dark:border-[#282832]">
            <CardTitle>Average Latency ms (24h simulated)</CardTitle>
          </CardHeader>
          <CardContent className="h-64 p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={app.metricsSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.25} />
                <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="avgLatencyMs" fill="#0057FF" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Telemetry &amp; Datadog Integration</CardTitle>
            <CardDescription>
              OpenTelemetry tracing, structured logs, health probe, and external APM dashboard reference.
            </CardDescription>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setDatadogOpen(true)}>
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Open Datadog dashboard</span>
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </Button>
        </CardHeader>
        <CardContent className="p-5">
          <dl className="grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Distributed tracing (OTel)</dt>
              <dd className="mt-1">
                <StatusIndicator status={app.observability.distributedTracing ? 'CONFIGURED' : 'DISABLED'} />
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Structured logging</dt>
              <dd className="mt-1">
                <StatusIndicator status={app.observability.structuredLogging ? 'CONFIGURED' : 'DISABLED'} />
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Datadog status</dt>
              <dd className="mt-1">
                <StatusIndicator status={app.observability.datadogEnabled ? 'CONFIGURED' : 'DISABLED'} />
              </dd>
            </div>
            <div>
              <dt className="text-slate-500 dark:text-slate-400">Health probe</dt>
              <dd className="mt-1 font-mono text-slate-900 dark:text-white">
                {app.observability.healthCheckPath}
              </dd>
            </div>
          </dl>
        </CardContent>
      </Card>

      <DatadogNoticeDialog
        open={datadogOpen}
        onOpenChange={setDatadogOpen}
        serviceTag={app.observability.datadogServiceTag}
      />
    </div>
  );
}

export function WorkspaceDeploymentsTab({
  app,
  deployments,
  onRequestAction,
}: {
  app: ConnectApplication;
  deployments: ConnectDeployment[];
  onRequestAction: (action: 'DEPLOY' | 'REDEPLOY' | 'ROLLBACK', version: string) => void;
}) {
  const [selectedDep, setSelectedDep] = useState<ConnectDeployment | null>(null);

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-[#CFD9E8] pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <CardTitle>Deployment History</CardTitle>
            <CardDescription>
              Simulated deployment lifecycle actions for {app.name} ({app.environment}).
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onRequestAction('REDEPLOY', app.currentVersion)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Redeploy</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => onRequestAction('DEPLOY', app.currentVersion)}
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deploy</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {deployments.length === 0 ? (
            <div className="px-6 py-10 text-center text-xs text-slate-500 dark:text-slate-400">
              No deployments recorded yet for this application.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Build</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Environment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Initiated by</TableHead>
                  <TableHead>Timestamp</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {deployments.map((dep) => (
                  <TableRow key={dep.id}>
                    <TableCell className="font-mono text-xs font-medium">{dep.buildNumber}</TableCell>
                    <TableCell className="font-mono text-xs">{dep.version}</TableCell>
                    <TableCell className="text-xs">{dep.environment}</TableCell>
                    <TableCell>
                      <StatusIndicator status={dep.status} />
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {dep.initiatedBy}
                    </TableCell>
                    <TableCell className="font-mono text-xs tabular-nums text-slate-600 dark:text-slate-300">
                      {dep.deployedAt}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedDep(dep)}>
                          Details
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => onRequestAction('ROLLBACK', dep.version)}
                        >
                          Rollback
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <DialogPrimitive.Root open={Boolean(selectedDep)} onOpenChange={(open) => !open && setSelectedDep(null)}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px]" />
          <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-[#CFD9E8] bg-white p-6 text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
            {selectedDep && (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
                  <div>
                    <DialogPrimitive.Title className="font-display text-lg font-semibold">
                      Deployment {selectedDep.buildNumber}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {selectedDep.appName} · {selectedDep.environment}
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close aria-label="Close details" className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-[#24242C]">
                    <X className="h-4 w-4" />
                  </DialogPrimitive.Close>
                </div>
                <dl className="mt-4 divide-y divide-[#DCE4F0] text-xs dark:divide-[#282832]">
                  <div className="flex justify-between py-2.5"><dt className="text-slate-500">Status</dt><dd><StatusIndicator status={selectedDep.status} /></dd></div>
                  <div className="flex justify-between py-2.5"><dt className="text-slate-500">Version</dt><dd className="font-mono">{selectedDep.version}</dd></div>
                  <div className="flex justify-between py-2.5"><dt className="text-slate-500">Strategy</dt><dd>{selectedDep.strategy}</dd></div>
                  <div className="flex justify-between py-2.5"><dt className="text-slate-500">Commit SHA</dt><dd className="font-mono">{selectedDep.commitSha}</dd></div>
                  <div className="flex justify-between py-2.5"><dt className="text-slate-500">Duration</dt><dd className="font-mono tabular-nums">{selectedDep.durationSeconds}s</dd></div>
                  <div className="flex justify-between py-2.5"><dt className="text-slate-500">Initiated by</dt><dd className="font-mono">{selectedDep.initiatedBy}</dd></div>
                  <div className="space-y-1 py-2.5"><dt className="text-slate-500">Release notes</dt><dd className="leading-relaxed text-slate-800 dark:text-slate-200">{selectedDep.notes}</dd></div>
                </dl>
              </>
            )}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
