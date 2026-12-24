import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Boxes, GitBranch, Rocket } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import {
  WorkspaceConfigTab,
  WorkspaceDeploymentsTab,
  WorkspaceObservabilityTab,
  WorkspaceSecretsTab,
  WorkspaceSecurityTab,
} from '@/src/connect/components/AppWorkspaceTabs';
import { CamelRouteInspector } from '@/src/connect/components/CamelRouteInspector';
import { ConfirmActionDialog } from '@/src/shared/components/common/ConfirmActionDialog';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useAuth } from '@/src/auth/context/AuthContext';
import {
  useConnectApplication,
  useConnectComponents,
  useConnectDeployments,
  useConnectRoutes,
  useTriggerConnectDeployment,
  useUpdateConnectAppProperties,
} from '@/src/connect/hooks/useConnect';
import { cn } from '@/src/shared/lib/utils';

type WorkspaceTab =
  | 'overview'
  | 'routes'
  | 'components'
  | 'configuration'
  | 'security'
  | 'secrets'
  | 'observability'
  | 'deployments';

const TABS: Array<{ id: WorkspaceTab; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'routes', label: 'Routes' },
  { id: 'components', label: 'Components' },
  { id: 'configuration', label: 'Configuration' },
  { id: 'security', label: 'Security' },
  { id: 'secrets', label: 'Secrets Management' },
  { id: 'observability', label: 'Observability' },
  { id: 'deployments', label: 'Deployments' },
];

export function ConnectAppWorkspacePage() {
  const { appId } = useParams<{ appId: string }>();
  const { operator } = useAuth();
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [selectedRouteId, setSelectedRouteId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    action: 'DEPLOY' | 'REDEPLOY' | 'ROLLBACK';
    version: string;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const { data: app, isLoading } = useConnectApplication(appId);
  const { data: routes = [] } = useConnectRoutes(app?.id);
  const { data: catalog = [] } = useConnectComponents();
  const { data: deployments = [] } = useConnectDeployments(app?.id);
  const updatePropsMutation = useUpdateConnectAppProperties();
  const deployMutation = useTriggerConnectDeployment();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-16 w-full" />
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!app) {
    return (
      <div className="space-y-6">
        <PageHeader title="Application not found" description="The requested Torana Connect application could not be located." />
        <Button asChild variant="outline" size="sm">
          <Link to="/connect/applications">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Applications</span>
          </Link>
        </Button>
      </div>
    );
  }

  const activeRoute = routes.find((r) => r.id === selectedRouteId) ?? routes[0] ?? null;
  const appComponents = catalog.filter((c) => app.selectedComponents.includes(c.name));

  const handleConfirmDeploy = async () => {
    if (!pendingAction) return;
    await deployMutation.mutateAsync({
      appId: app.id,
      environment: app.environment,
      version: pendingAction.version,
      action: pendingAction.action,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setNotice(
      `Simulated ${pendingAction.action.toLowerCase()} completed for ${app.name} (${pendingAction.version}) in ${app.environment}.`
    );
    setPendingAction(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={app.name}
        description={`${app.appId} · ${app.description}`}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/connect/applications">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Applications</span>
              </Link>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => setPendingAction({ action: 'DEPLOY', version: app.currentVersion })}
            >
              <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Deploy</span>
            </Button>
          </div>
        }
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

      {/* Workspace Tabs */}
      <div className="overflow-x-auto border-b border-[#CBD6E6] dark:border-[#282832]">
        <nav aria-label="Application workspace tabs" className="flex min-w-max gap-1">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'border-b-2 px-3.5 py-2.5 text-xs font-medium whitespace-nowrap transition-colors',
                  active
                    ? 'border-[#0057FF] text-[#0057FF] dark:border-zinc-200 dark:text-zinc-200'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-600 dark:hover:text-white'
                )}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <CardTitle>Application Metadata &amp; Runtime</CardTitle>
                <div className="flex items-center gap-3">
                  <StatusIndicator status={app.status} />
                  <StatusIndicator status={app.health} />
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-5">
              <dl className="grid gap-x-6 gap-y-4 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Application ID</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">{app.appId}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Application Type</dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-white">{app.appType}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Current Version</dt>
                  <dd className="mt-0.5 font-mono font-medium text-slate-900 dark:text-white">{app.currentVersion}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Environment</dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-white">{app.environment}</dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Runtime</dt>
                  <dd className="mt-0.5 font-mono text-slate-900 dark:text-white">
                    Apache Camel {app.camelVersion} · Java {app.javaVersion}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-500 dark:text-slate-400">Compute Profile</dt>
                  <dd className="mt-0.5 text-slate-900 dark:text-white">{app.runtimeProfile}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-slate-500 dark:text-slate-400">Repository</dt>
                  <dd className="mt-0.5 flex items-center gap-1.5 font-mono text-[#0057FF] dark:text-zinc-200">
                    <GitBranch className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{app.repositoryUrl}</span>
                    <span className="text-slate-400">({app.defaultBranch})</span>
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Recent Deployments</CardTitle>
              <CardDescription>Latest builds promoted for this app.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {deployments.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-slate-500">
                  Not yet deployed.
                </div>
              ) : (
                <ul className="divide-y divide-[#DCE4F0] text-xs dark:divide-[#282832]">
                  {deployments.slice(0, 4).map((dep) => (
                    <li key={dep.id} className="flex items-center justify-between gap-2 px-5 py-3">
                      <div>
                        <div className="font-mono font-medium text-slate-900 dark:text-white">
                          {dep.buildNumber} · v{dep.version}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {dep.environment} · {dep.deployedAt}
                        </div>
                      </div>
                      <StatusIndicator status={dep.status} />
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'routes' && (
        <div className="grid gap-6 lg:grid-cols-3">
          <Card>
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Apache Camel Routes ({routes.length})</CardTitle>
              <CardDescription>Select a route to inspect its flow and YAML DSL.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {routes.length === 0 ? (
                <div className="px-5 py-8 text-center text-xs text-slate-500">
                  No routes registered for this application yet.
                </div>
              ) : (
                <ul className="divide-y divide-[#DCE4F0] dark:divide-[#282832]">
                  {routes.map((route) => {
                    const selected = activeRoute?.id === route.id;
                    return (
                      <li key={route.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedRouteId(route.id)}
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
                          <div className="mt-1 truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {route.sourceEndpoint}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
              <CardTitle>Integration Designer Inspector</CardTitle>
              <CardDescription>Visual pipeline flow and Apache Camel YAML route definition.</CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              {activeRoute ? (
                <CamelRouteInspector route={activeRoute} />
              ) : (
                <div className="py-10 text-center text-xs text-slate-500">
                  Select a route or add route definitions in the application repository.
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'components' && (
        <Card>
          <CardHeader className="border-b border-[#CFD9E8] pb-4 dark:border-[#282832]">
            <div className="flex items-center gap-2">
              <Boxes className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <CardTitle>Configured Integration Components ({appComponents.length})</CardTitle>
            </div>
            <CardDescription>Apache Camel starter components enabled for {app.name}.</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Component</TableHead>
                  <TableHead>Artifact</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Protocol</TableHead>
                  <TableHead>Usage Notes</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {appComponents.map((cmp) => (
                  <TableRow key={cmp.id}>
                    <TableCell className="font-medium text-slate-900 dark:text-white">{cmp.name}</TableCell>
                    <TableCell className="font-mono text-xs text-[#0057FF] dark:text-zinc-200">{cmp.camelArtifact}</TableCell>
                    <TableCell className="text-xs">{cmp.category}</TableCell>
                    <TableCell className="font-mono text-xs">{cmp.protocol}</TableCell>
                    <TableCell className="text-xs text-slate-600 dark:text-slate-300">{cmp.usageNotes}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'configuration' && (
        <WorkspaceConfigTab
          app={app}
          isSaving={updatePropsMutation.isPending}
          onSave={async (props) => {
            await updatePropsMutation.mutateAsync({
              appId: app.id,
              properties: props,
              actor: operator?.email ?? 'operator@torana.io',
            });
          }}
        />
      )}

      {activeTab === 'security' && <WorkspaceSecurityTab app={app} />}
      {activeTab === 'secrets' && <WorkspaceSecretsTab app={app} />}
      {activeTab === 'observability' && <WorkspaceObservabilityTab app={app} />}
      {activeTab === 'deployments' && (
        <WorkspaceDeploymentsTab
          app={app}
          deployments={deployments}
          onRequestAction={(action, version) => setPendingAction({ action, version })}
        />
      )}

      <ConfirmActionDialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title={
          pendingAction?.action === 'ROLLBACK'
            ? 'Confirm deployment rollback'
            : pendingAction?.action === 'REDEPLOY'
              ? 'Confirm redeployment'
              : 'Confirm deployment'
        }
        description="Simulated operation — records a new deployment entry and updates runtime status in placeholder state."
        confirmLabel={
          pendingAction?.action === 'ROLLBACK'
            ? 'Confirm rollback'
            : pendingAction?.action === 'REDEPLOY'
              ? 'Confirm redeploy'
              : 'Confirm deploy'
        }
        destructive={pendingAction?.action === 'ROLLBACK'}
        pending={deployMutation.isPending}
        details={
          pendingAction
            ? [
                { label: 'Application', value: app.appId },
                { label: 'Target version', value: pendingAction.version },
                { label: 'Environment', value: app.environment },
                { label: 'Strategy', value: app.cicd.deploymentStrategy },
              ]
            : []
        }
        onConfirm={() => void handleConfirmDeploy()}
      />
    </div>
  );
}
