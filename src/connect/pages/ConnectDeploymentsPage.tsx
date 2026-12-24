import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { ConfirmActionDialog } from '@/src/shared/components/common/ConfirmActionDialog';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useAuth } from '@/src/auth/context/AuthContext';
import { useConnectDeployments, useTriggerConnectDeployment } from '@/src/connect/hooks/useConnect';
import type { ConnectDeployment, ConnectEnvironmentName } from '@/src/connect/types/connect';

export function ConnectDeploymentsPage() {
  const { operator } = useAuth();
  const { data: deployments = [] } = useConnectDeployments();
  const deployMutation = useTriggerConnectDeployment();
  const [envFilter, setEnvFilter] = useState<'ALL' | ConnectEnvironmentName>('ALL');
  const [actionTarget, setActionTarget] = useState<{
    deployment: ConnectDeployment;
    action: 'REDEPLOY' | 'ROLLBACK';
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const filtered = useMemo(
    () => (envFilter === 'ALL' ? deployments : deployments.filter((d) => d.environment === envFilter)),
    [deployments, envFilter]
  );

  const handleConfirm = async () => {
    if (!actionTarget) return;
    await deployMutation.mutateAsync({
      appId: actionTarget.deployment.appId,
      environment: actionTarget.deployment.environment,
      version: actionTarget.deployment.version,
      action: actionTarget.action,
      actor: operator?.email ?? 'operator@torana.io',
    });
    setNotice(
      `Simulated ${actionTarget.action.toLowerCase()} completed for ${actionTarget.deployment.appName} v${actionTarget.deployment.version}.`
    );
    setActionTarget(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Deployments"
        description="Cross-application deployment history, redeployments, and rollback actions (simulated)."
        actions={
          <select
            aria-label="Filter deployments by environment"
            value={envFilter}
            onChange={(e) => setEnvFilter(e.target.value as 'ALL' | ConnectEnvironmentName)}
            className="h-8 rounded-md border border-[#C2CFE3] bg-white px-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]"
          >
            <option value="ALL">All environments</option>
            <option value="Development">Development</option>
            <option value="QA">QA</option>
            <option value="UAT">UAT</option>
            <option value="Production">Production</option>
          </select>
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

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Build</TableHead>
                <TableHead>Application</TableHead>
                <TableHead>Version</TableHead>
                <TableHead>Environment</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Initiated by</TableHead>
                <TableHead>Deployed</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((dep) => (
                <TableRow key={dep.id}>
                  <TableCell className="font-mono text-xs font-medium">{dep.buildNumber}</TableCell>
                  <TableCell>
                    <Link
                      to={`/connect/applications/${dep.appId}`}
                      className="font-medium text-slate-900 hover:text-[#0057FF] dark:text-white dark:hover:text-white"
                    >
                      {dep.appName}
                    </Link>
                  </TableCell>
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
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setActionTarget({ deployment: dep, action: 'REDEPLOY' })}
                      >
                        Redeploy
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setActionTarget({ deployment: dep, action: 'ROLLBACK' })}
                      >
                        Rollback
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <ConfirmActionDialog
        open={actionTarget !== null}
        onOpenChange={(open) => !open && setActionTarget(null)}
        title={actionTarget?.action === 'ROLLBACK' ? 'Confirm rollback' : 'Confirm redeployment'}
        description="Simulated operation — records a new deployment entry in placeholder state."
        confirmLabel={actionTarget?.action === 'ROLLBACK' ? 'Rollback' : 'Redeploy'}
        destructive={actionTarget?.action === 'ROLLBACK'}
        pending={deployMutation.isPending}
        details={
          actionTarget
            ? [
                { label: 'Application', value: actionTarget.deployment.appName },
                { label: 'Version', value: actionTarget.deployment.version },
                { label: 'Environment', value: actionTarget.deployment.environment },
              ]
            : []
        }
        onConfirm={() => void handleConfirm()}
      />
    </div>
  );
}
