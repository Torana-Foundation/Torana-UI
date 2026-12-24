import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Blocks, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { CamelRouteInspector } from '@/src/connect/components/CamelRouteInspector';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { useConnectApplications, useConnectRoutes } from '@/src/connect/hooks/useConnect';
import { cn } from '@/src/shared/lib/utils';

export function ConnectDesignerPage() {
  const { data: routes = [] } = useConnectRoutes();
  const { data: apps = [] } = useConnectApplications();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const activeRoute = routes.find((r) => r.id === selectedId) ?? routes[0] ?? null;
  const appMap = new Map(apps.map((a) => [a.id, a]));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integration Designer"
        description="Inspect Apache Camel routes, step pipelines, and YAML DSL definitions across Connect applications."
        actions={
          <Button asChild size="sm" className="whitespace-nowrap">
            <Link
              to={
                activeRoute
                  ? `/connect/karavan?project=${encodeURIComponent(
                      appMap.get(activeRoute.appId)?.appId ?? activeRoute.appId
                    )}`
                  : '/connect/karavan'
              }
            >
              <Blocks className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Open in Apache Karavan</span>
            </Link>
          </Button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <CardTitle>Routes ({routes.length})</CardTitle>
            <CardDescription>Select a route to inspect in the designer.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-[#DCE4F0] dark:divide-[#282832]">
              {routes.map((route) => {
                const parentApp = appMap.get(route.appId);
                const selected = activeRoute?.id === route.id;
                return (
                  <li key={route.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(route.id)}
                      className={cn(
                        'w-full px-5 py-3.5 text-left text-xs transition-colors',
                        selected
                          ? 'bg-[#E6EFFD] dark:bg-[#202027]'
                          : 'hover:bg-[#EFF4FB] dark:hover:bg-[#24242C]'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-semibold text-slate-900 dark:text-white">
                          {route.name}
                        </span>
                        <StatusIndicator status={route.status} />
                      </div>
                      <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {parentApp?.name ?? route.appId}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <div>
              <CardTitle>Route Inspector (Placeholder Designer)</CardTitle>
              <CardDescription>Component pipeline graph and YAML DSL source.</CardDescription>
            </div>
            {activeRoute && (
              <Button asChild variant="outline" size="sm">
                <Link to={`/connect/applications/${activeRoute.appId}`}>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open App</span>
                </Link>
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-5">
            {activeRoute ? (
              <CamelRouteInspector route={activeRoute} />
            ) : (
              <div className="py-10 text-center text-xs text-slate-500">No routes available.</div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
