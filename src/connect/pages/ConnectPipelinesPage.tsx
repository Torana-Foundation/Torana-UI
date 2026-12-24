import { useState, type FormEvent } from 'react';
import { Play, Save } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { useAuth } from '@/src/auth/context/AuthContext';
import {
  useConnectApplications,
  useConnectPipelineConfig,
  useConnectPipelines,
  useSaveConnectPipelineConfig,
  useTriggerConnectPipeline,
} from '@/src/connect/hooks/useConnect';
import { cn } from '@/src/shared/lib/utils';
import type { ConnectPipelineConfig } from '@/src/connect/types/connect';

export function ConnectPipelinesPage() {
  const { operator } = useAuth();
  const { data: runs = [] } = useConnectPipelines();
  const { data: apps = [] } = useConnectApplications();
  const { data: savedConfig } = useConnectPipelineConfig();
  const triggerMutation = useTriggerConnectPipeline();
  const saveConfigMutation = useSaveConnectPipelineConfig();

  const [tab, setTab] = useState<'executions' | 'config'>('executions');
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null);
  const [selectedStageOrder, setSelectedStageOrder] = useState<number>(1);
  const [runAppId, setRunAppId] = useState('app-policy-sync');
  const [notice, setNotice] = useState<string | null>(null);
  const [configDraft, setConfigDraft] = useState<ConnectPipelineConfig | null>(null);

  const activeRun = runs.find((r) => r.id === selectedRunId) ?? runs[0] ?? null;
  const activeStage =
    activeRun?.stages.find((s) => s.order === selectedStageOrder) ?? activeRun?.stages[0] ?? null;

  const currentConfig: ConnectPipelineConfig | null = configDraft ?? savedConfig ?? null;

  const handleRunPipeline = async () => {
    const app = apps.find((a) => a.id === runAppId) ?? apps[0];
    if (!app) return;
    const created = await triggerMutation.mutateAsync({
      appId: app.id,
      branch: app.defaultBranch,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setSelectedRunId(created.id);
    setSelectedStageOrder(1);
    setNotice(`Simulated GitHub Actions run ${created.buildNumber} for ${app.name}.`);
  };

  const handleSaveConfig = async (e: FormEvent) => {
    e.preventDefault();
    if (!currentConfig) return;
    await saveConfigMutation.mutateAsync({
      config: currentConfig,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setConfigDraft(null);
    setNotice('Saved GitHub Actions pipeline configuration (placeholder state).');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="CI/CD Pipelines"
        description="GitHub Actions 9-stage delivery pipelines, execution history, logs, and editable configuration."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select application to run pipeline"
              value={runAppId}
              onChange={(e) => setRunAppId(e.target.value)}
              className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
            >
              {apps.map((a) => (
                <option key={a.id} value={a.id}>{a.name}</option>
              ))}
            </select>
            <Button
              type="button"
              size="sm"
              onClick={() => void handleRunPipeline()}
              disabled={triggerMutation.isPending}
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run pipeline</span>
            </Button>
          </div>
        }
      />

      {notice && (
        <div role="status" className="flex items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100">
          <span>{notice}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setNotice(null)} className="h-6 px-2 text-xs">
            Dismiss
          </Button>
        </div>
      )}

      <div className="border-b border-[#CBD6E6] dark:border-[#282832]">
        <nav className="flex gap-1">
          <button
            type="button"
            onClick={() => setTab('executions')}
            className={cn(
              'border-b-2 px-4 py-2.5 text-xs font-medium',
              tab === 'executions'
                ? 'border-[#0057FF] text-[#0057FF] dark:border-zinc-200 dark:text-zinc-200'
                : 'border-transparent text-slate-600 dark:text-slate-300'
            )}
          >
            Executions
          </button>
          <button
            type="button"
            onClick={() => setTab('config')}
            className={cn(
              'border-b-2 px-4 py-2.5 text-xs font-medium',
              tab === 'config'
                ? 'border-[#0057FF] text-[#0057FF] dark:border-zinc-200 dark:text-zinc-200'
                : 'border-transparent text-slate-600 dark:text-slate-300'
            )}
          >
            Pipeline Configuration
          </button>
        </nav>
      </div>

      {tab === 'executions' ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Execution History</CardTitle>
              <CardDescription>Provider: GitHub Actions</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <ul className="divide-y divide-[#DCE4F0] dark:divide-[#282832]">
                {runs.map((run) => {
                  const selected = activeRun?.id === run.id;
                  return (
                    <li key={run.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRunId(run.id);
                          setSelectedStageOrder(1);
                        }}
                        className={cn(
                          'w-full px-5 py-3.5 text-left text-xs transition-colors',
                          selected ? 'bg-[#E6EFFD] dark:bg-[#202027]' : 'hover:bg-[#EFF4FB] dark:hover:bg-[#24242C]'
                        )}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono font-semibold text-slate-900 dark:text-white">
                            {run.buildNumber} · {run.appName}
                          </span>
                          <StatusIndicator status={run.status} />
                        </div>
                        <div className="mt-1 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                          {run.branch} · {run.commitSha} · {run.totalDurationSeconds}s
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <CardTitle>
                    {activeRun ? `${activeRun.buildNumber} · ${activeRun.pipelineName}` : 'Pipeline Stages'}
                  </CardTitle>
                  <CardDescription>
                    Click any stage below to inspect its simulated execution logs.
                  </CardDescription>
                </div>
                {activeRun && <StatusIndicator status={activeRun.status} />}
              </div>
            </CardHeader>
            <CardContent className="space-y-4 p-5">
              {activeRun && (
                <>
                  <ol className="divide-y divide-[#DCE4F0] rounded-md border border-[#CFD9E8] dark:divide-[#282832] dark:border-[#30303B]">
                    {activeRun.stages.map((stage) => {
                      const active = activeStage?.order === stage.order;
                      return (
                        <li key={stage.order}>
                          <button
                            type="button"
                            onClick={() => setSelectedStageOrder(stage.order)}
                            className={cn(
                              'flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-xs transition-colors',
                              active ? 'bg-[#E6EFFD] dark:bg-[#202027]' : 'hover:bg-[#EFF4FB] dark:hover:bg-[#24242C]'
                            )}
                          >
                            <span className="font-medium text-slate-900 dark:text-white">
                              {stage.order}. {stage.name}
                            </span>
                            <div className="flex items-center gap-3">
                              <span className="font-mono text-[11px] text-slate-500 tabular-nums">
                                {stage.durationSeconds}s
                              </span>
                              <StatusIndicator status={stage.status} />
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ol>

                  {activeStage && (
                    <div className="overflow-hidden rounded-md border border-[#CFD9E8] bg-[#0B1222] dark:border-[#30303B]">
                      <div className="border-b border-[#1E2E4F] px-3 py-2 font-mono text-[11px] text-slate-300">
                        Stage {activeStage.order}: {activeStage.name} (simulated log output)
                      </div>
                      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-200">
                        {activeStage.logs.join('\n')}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        currentConfig && (
          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>GitHub Actions Pipeline Configuration</CardTitle>
              <CardDescription>Editable default CI/CD settings applied to Connect applications.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={(e) => void handleSaveConfig(e)} className="grid gap-4 md:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Workflow file</label>
                  <Input
                    value={currentConfig.workflowFile}
                    onChange={(e) => setConfigDraft({ ...currentConfig, workflowFile: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Container registry</label>
                  <Input
                    value={currentConfig.containerRegistry}
                    onChange={(e) => setConfigDraft({ ...currentConfig, containerRegistry: e.target.value })}
                    className="font-mono text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Build tool</label>
                  <select
                    value={currentConfig.javaBuildTool}
                    onChange={(e) => setConfigDraft({ ...currentConfig, javaBuildTool: e.target.value as 'Maven' | 'Gradle' })}
                    className="h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
                  >
                    <option value="Maven">Maven</option>
                    <option value="Gradle">Gradle</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Security scanner</label>
                  <select
                    value={currentConfig.securityScanner}
                    onChange={(e) => setConfigDraft({ ...currentConfig, securityScanner: e.target.value as 'Trivy' | 'Snyk' | 'CodeQL' })}
                    className="h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
                  >
                    <option value="Trivy">Trivy</option>
                    <option value="Snyk">Snyk</option>
                    <option value="CodeQL">CodeQL</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-medium">Health check timeout (seconds)</label>
                  <Input
                    type="number"
                    value={currentConfig.healthCheckTimeoutSeconds}
                    onChange={(e) =>
                      setConfigDraft({ ...currentConfig, healthCheckTimeoutSeconds: Number(e.target.value) || 60 })
                    }
                    className="font-mono text-xs"
                  />
                </div>
                <div className="flex flex-col justify-center gap-2 pt-2 text-xs">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={currentConfig.autoDeployDev}
                      onChange={(e) => setConfigDraft({ ...currentConfig, autoDeployDev: e.target.checked })}
                      className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                    />
                    <span>Auto-deploy to Development on merge</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={currentConfig.requireApprovalProd}
                      onChange={(e) => setConfigDraft({ ...currentConfig, requireApprovalProd: e.target.checked })}
                      className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                    />
                    <span>Require manual approval for Production</span>
                  </label>
                </div>
                <div className="flex justify-end md:col-span-2 pt-2">
                  <Button type="submit" size="sm" disabled={saveConfigMutation.isPending}>
                    <Save className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Save configuration</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )
      )}
    </div>
  );
}
