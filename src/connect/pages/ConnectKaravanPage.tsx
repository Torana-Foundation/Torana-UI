import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Settings, Workflow } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { KaravanEmbedView } from '@/src/connect/components/KaravanEmbedView';
import { Button } from '@/src/shared/components/ui/button';
import { useAuth } from '@/src/auth/context/AuthContext';
import {
  useConnectApplications,
  useConnectPlatformSettings,
  useSaveConnectPlatformSettings,
} from '@/src/connect/hooks/useConnect';

export function ConnectKaravanPage() {
  const { operator } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: apps = [] } = useConnectApplications();
  const { data: settings } = useConnectPlatformSettings();
  const saveSettings = useSaveConnectPlatformSettings();
  const [savedBanner, setSavedBanner] = useState<string | null>(null);

  const selectedProject = searchParams.get('project') ?? '';
  const baseUrl = settings?.karavanUrl || 'http://localhost:8081';

  const handleSaveUrl = (newUrl: string) => {
    if (!settings) return;
    void saveSettings.mutateAsync({
      settings: { ...settings, karavanUrl: newUrl },
      actor: operator?.email ?? 'operator@torana.io',
    });
    setSavedBanner(`Updated Apache Karavan URL to ${newUrl}`);
    window.setTimeout(() => setSavedBanner(null), 3000);
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Apache Karavan"
        description="Embedded standalone Apache Karavan visual designer for authoring and exporting Apache Camel routes."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter Karavan project"
              value={selectedProject}
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  setSearchParams({ project: val });
                } else {
                  setSearchParams({});
                }
              }}
              className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs text-slate-900 dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
            >
              <option value="">Karavan Workspace (All Projects)</option>
              {apps.map((app) => (
                <option key={app.id} value={app.appId}>
                  {app.name} ({app.appId})
                </option>
              ))}
            </select>
            <Button asChild variant="outline" size="sm" className="whitespace-nowrap">
              <Link to="/connect/designer">
                <Workflow className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Built-in inspector</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm" className="whitespace-nowrap">
              <Link to="/connect/settings">
                <Settings className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Settings</span>
              </Link>
            </Button>
          </div>
        }
      />

      {savedBanner && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-900 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-100"
        >
          {savedBanner}
        </div>
      )}

      <KaravanEmbedView
        baseUrl={baseUrl}
        projectSlug={selectedProject || undefined}
        onSaveUrl={handleSaveUrl}
      />
    </div>
  );
}
