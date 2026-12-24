import { useState, type FormEvent } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { useAuth } from '@/src/auth/context/AuthContext';
import { useConnectRuntimeConfig, useSaveConnectRuntimeConfig } from '@/src/connect/hooks/useConnect';
import type { ConnectRuntimeGlobalConfig } from '@/src/connect/types/connect';

const SELECT_CLASS =
  'h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white';

export function ConnectRuntimeConfigPage() {
  const { operator } = useAuth();
  const { data: savedConfig, isLoading } = useConnectRuntimeConfig();
  const saveMutation = useSaveConnectRuntimeConfig();

  const [draft, setDraft] = useState<ConnectRuntimeGlobalConfig | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const current = draft ?? savedConfig ?? null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!current) return;
    await saveMutation.mutateAsync({
      config: current,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setDraft(null);
    setNotice('Global Apache Camel & Java runtime defaults saved (placeholder state).');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Runtime Configuration"
        description="Global Apache Camel and JVM defaults applied when scaffolding and deploying new Connect integration applications."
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

      {isLoading || !current ? (
        <Card>
          <CardContent className="p-8 text-center text-xs text-slate-500">
            Loading runtime defaults...
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Engine Versions &amp; JVM Baseline</CardTitle>
              <CardDescription>
                Default versions preselected in the Create Application wizard and container build pipelines.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 p-6 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Default Apache Camel version
                </label>
                <select
                  value={current.defaultCamelVersion}
                  onChange={(e) => setDraft({ ...current, defaultCamelVersion: e.target.value })}
                  className={SELECT_CLASS}
                >
                  <option value="4.8.1">4.8.1 LTS</option>
                  <option value="4.6.0">4.6.0</option>
                  <option value="4.4.3">4.4.3 LTS</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Default Java version
                </label>
                <select
                  value={current.defaultJavaVersion}
                  onChange={(e) => setDraft({ ...current, defaultJavaVersion: e.target.value })}
                  className={SELECT_CLASS}
                >
                  <option value="21">Java 21 LTS</option>
                  <option value="17">Java 17 LTS</option>
                </select>
              </div>
              <div className="space-y-1.5 md:col-span-2">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Default JVM flags
                </label>
                <Input
                  value={current.defaultJvmOpts}
                  onChange={(e) => setDraft({ ...current, defaultJvmOpts: e.target.value })}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Health check endpoint path
                </label>
                <Input
                  value={current.healthEndpointPath}
                  onChange={(e) => setDraft({ ...current, healthEndpointPath: e.target.value })}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Default thread pool size
                </label>
                <Input
                  type="number"
                  min={4}
                  max={512}
                  value={current.defaultThreadPoolSize}
                  onChange={(e) =>
                    setDraft({ ...current, defaultThreadPoolSize: Number(e.target.value) || 16 })
                  }
                  className="font-mono text-xs tabular-nums"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Resilience &amp; Lifecycle Defaults</CardTitle>
              <CardDescription>
                Standard redelivery, circuit breaker, and graceful shutdown tolerances for Camel routes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 p-6 md:grid-cols-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Max redeliveries
                </label>
                <Input
                  type="number"
                  min={0}
                  max={20}
                  value={current.maxRedeliveries}
                  onChange={(e) => setDraft({ ...current, maxRedeliveries: Number(e.target.value) || 0 })}
                  className="font-mono text-xs tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Circuit breaker threshold (%)
                </label>
                <Input
                  type="number"
                  min={5}
                  max={100}
                  value={current.circuitBreakerThresholdPercent}
                  onChange={(e) =>
                    setDraft({
                      ...current,
                      circuitBreakerThresholdPercent: Number(e.target.value) || 50,
                    })
                  }
                  className="font-mono text-xs tabular-nums"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Graceful shutdown timeout (s)
                </label>
                <Input
                  type="number"
                  min={5}
                  max={300}
                  value={current.gracefulShutdownTimeoutSec}
                  onChange={(e) =>
                    setDraft({
                      ...current,
                      gracefulShutdownTimeoutSec: Number(e.target.value) || 30,
                    })
                  }
                  className="font-mono text-xs tabular-nums"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!draft || saveMutation.isPending}
              onClick={() => setDraft(null)}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Discard changes</span>
            </Button>
            <Button type="submit" size="sm" disabled={saveMutation.isPending}>
              <Save className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save runtime defaults</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
