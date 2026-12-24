import { useState, type FormEvent } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { useAuth } from '@/src/auth/context/AuthContext';
import {
  useConnectPlatformSettings,
  useSaveConnectPlatformSettings,
} from '@/src/connect/hooks/useConnect';
import type { ConnectPlatformSettings } from '@/src/connect/types/connect';

const SELECT_CLASS =
  'h-9 w-full rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white';

export function ConnectPlatformSettingsPage() {
  const { operator } = useAuth();
  const { data: savedSettings, isLoading } = useConnectPlatformSettings();
  const saveMutation = useSaveConnectPlatformSettings();

  const [draft, setDraft] = useState<ConnectPlatformSettings | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const current = draft ?? savedSettings ?? null;

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!current) return;
    await saveMutation.mutateAsync({
      settings: current,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setDraft(null);
    setNotice('Torana Connect platform settings saved (placeholder state).');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Platform Settings"
        description="Organization-level defaults for GitHub repositories, container registries, OpenBao endpoints, Datadog telemetry, and identity enforcement."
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
            Loading platform settings...
          </CardContent>
        </Card>
      ) : (
        <form onSubmit={(e) => void handleSave(e)} className="space-y-6">
          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Source Control &amp; Delivery Defaults</CardTitle>
              <CardDescription>
                Placeholder defaults used when registering repositories and scaffolding CI/CD workflows.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 p-6 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Platform display name
                </label>
                <Input
                  value={current.platformName}
                  onChange={(e) => setDraft({ ...current, platformName: e.target.value })}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Default GitHub organization
                </label>
                <Input
                  value={current.defaultGithubOrg}
                  onChange={(e) => setDraft({ ...current, defaultGithubOrg: e.target.value })}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Default container registry
                </label>
                <Input
                  value={current.defaultContainerRegistry}
                  onChange={(e) => setDraft({ ...current, defaultContainerRegistry: e.target.value })}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  CI/CD provider
                </label>
                <select
                  value={current.defaultCicdProvider}
                  onChange={(e) =>
                    setDraft({
                      ...current,
                      defaultCicdProvider: e.target.value as 'GitHub Actions',
                    })
                  }
                  className={SELECT_CLASS}
                >
                  <option value="GitHub Actions">GitHub Actions</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Security, Secrets &amp; Observability</CardTitle>
              <CardDescription>
                Configure OpenBao endpoint placeholders, Datadog site region, and platform-wide identity policy.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 p-6 md:grid-cols-2">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  OpenBao endpoint URL (placeholder)
                </label>
                <Input
                  value={current.openBaoBaseUrl}
                  onChange={(e) => setDraft({ ...current, openBaoBaseUrl: e.target.value })}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Apache Karavan URL (embedded iframe)
                </label>
                <Input
                  value={current.karavanUrl}
                  onChange={(e) => setDraft({ ...current, karavanUrl: e.target.value })}
                  placeholder="http://localhost:8081 or /karavan"
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Datadog site
                </label>
                <select
                  value={current.datadogSite}
                  onChange={(e) => setDraft({ ...current, datadogSite: e.target.value })}
                  className={SELECT_CLASS}
                >
                  <option value="datadoghq.com">datadoghq.com (US1)</option>
                  <option value="us3.datadoghq.com">us3.datadoghq.com (US3)</option>
                  <option value="us5.datadoghq.com">us5.datadoghq.com (US5)</option>
                  <option value="datadoghq.eu">datadoghq.eu (EU1)</option>
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Audit retention (days)
                </label>
                <Input
                  type="number"
                  min={7}
                  max={3650}
                  value={current.auditRetentionDays}
                  onChange={(e) =>
                    setDraft({ ...current, auditRetentionDays: Number(e.target.value) || 90 })
                  }
                  className="font-mono text-xs tabular-nums"
                />
              </div>
              <div className="space-y-2.5 pt-1 text-xs md:col-span-2">
                <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={current.datadogIntegrationEnabled}
                    onChange={(e) =>
                      setDraft({ ...current, datadogIntegrationEnabled: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                  />
                  <span>Enable Datadog APM integration placeholder across Connect applications</span>
                </label>
                <div />
                <label className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={current.enforceToranaIdentity}
                    onChange={(e) =>
                      setDraft({ ...current, enforceToranaIdentity: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-[#0057FF] dark:accent-zinc-200"
                  />
                  <span>Enforce Torana Identity OAuth2 authentication for new applications</span>
                </label>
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
              <span>Save platform settings</span>
            </Button>
          </div>
        </form>
      )}
    </div>
  );
}
