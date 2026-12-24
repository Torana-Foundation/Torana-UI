import { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Check,
  Copy,
  KeyRound,
  Loader2,
  Lock,
  Pencil,
  Plus,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { ProviderConfigDialog } from '@/src/identity/components/providers/ProviderConfigDialog';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/src/shared/components/ui/card';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
import { useOrganizations } from '@/src/identity/hooks/useOrganizations';
import { useProviders, useTestProviderConnectivity } from '@/src/identity/hooks/useProviders';
import type { IdentityProviderConfig, ProviderConnectivityResult } from '@/src/identity/types/iam';

export function ProvidersPage() {
  const { data: providers = [], isLoading, isError, error, refetch } = useProviders();
  const { data: organizations = [] } = useOrganizations();
  const testConnectivityMutation = useTestProviderConnectivity();

  const [selectedOrgFilter, setSelectedOrgFilter] = useState<string>('ALL');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<IdentityProviderConfig | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testingProviderId, setTestingProviderId] = useState<string | null>(null);
  const [lastProbeById, setLastProbeById] = useState<Record<string, ProviderConnectivityResult>>({});

  const filteredProviders = useMemo(() => {
    if (selectedOrgFilter === 'ALL') return providers;
    return providers.filter((p) => p.organizationId === selectedOrgFilter);
  }, [providers, selectedOrgFilter]);

  const unconfiguredOrgs = useMemo(() => {
    const configuredOrgIds = new Set(providers.map((p) => p.organizationId));
    return organizations.filter((o) => !configuredOrgIds.has(o.id));
  }, [organizations, providers]);

  const handleCopyCallback = (provider: IdentityProviderConfig) => {
    void navigator.clipboard.writeText(provider.callbackUrl);
    setCopiedId(provider.id);
    window.setTimeout(() => {
      setCopiedId((curr) => (curr === provider.id ? null : curr));
    }, 1800);
  };

  const handleTestConnectivity = async (providerId: string) => {
    setTestingProviderId(providerId);
    try {
      const result = await testConnectivityMutation.mutateAsync(providerId);
      setLastProbeById((prev) => ({ ...prev, [providerId]: result }));
    } finally {
      setTestingProviderId(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Identity Provider Configuration"
        description="Configure GitHub OAuth per organization, choose managed or customer-managed mode, manage callback URLs, and verify connectivity."
        actions={
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingProvider(null);
              setDialogOpen(true);
            }}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Configure GitHub OAuth</span>
          </Button>
        }
      />

      {isError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">
                  Unable to load identity providers
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  {error instanceof Error ? error.message : 'Unexpected API error'}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Organization Filter */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2.5">
          <label htmlFor="idp-org-filter" className="text-xs font-medium text-slate-600 dark:text-slate-300">
            Organization:
          </label>
          <select
            id="idp-org-filter"
            value={selectedOrgFilter}
            onChange={(e) => setSelectedOrgFilter(e.target.value)}
            className="h-9 rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white"
          >
            <option value="ALL">All organizations ({providers.length})</option>
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs text-slate-500 dark:text-slate-400">
          Client secrets are stored write-only and never displayed after saving.
        </p>
      </div>

      {/* Configured Provider Cards */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      ) : filteredProviders.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
              <KeyRound className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
              No GitHub OAuth provider configured for this filter
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Set up a Torana-managed or customer-managed GitHub OAuth application.
            </p>
            <Button
              type="button"
              size="sm"
              className="mt-4"
              onClick={() => {
                setEditingProvider(null);
                setDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Configure GitHub OAuth</span>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filteredProviders.map((provider) => {
            const probe = lastProbeById[provider.id];
            const isTesting = testingProviderId === provider.id;

            return (
              <Card key={provider.id}>
                <CardHeader className="flex flex-row items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-[#282832]">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 shrink-0 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                      <CardTitle className="truncate">{provider.displayName}</CardTitle>
                    </div>
                    <CardDescription className="mt-1">
                      {provider.organizationName} &middot;{' '}
                      {provider.managementMode === 'MANAGED'
                        ? 'Torana Managed'
                        : 'Customer Managed'}
                    </CardDescription>
                  </div>
                  <StatusIndicator status={provider.status} />
                </CardHeader>

                <CardContent className="space-y-4 p-5">
                  <dl className="space-y-2.5 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Client ID</dt>
                      <dd className="truncate font-mono text-slate-900 dark:text-slate-200">
                        {provider.clientId || 'Not set'}
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Client Secret</dt>
                      <dd className="inline-flex items-center gap-1.5 font-mono text-slate-700 dark:text-slate-300">
                        <Lock className="h-3 w-3 text-slate-400" aria-hidden="true" />
                        <span>
                          {provider.managementMode === 'MANAGED'
                            ? 'Managed by Torana'
                            : provider.hasClientSecret
                              ? 'Stored (write-only)'
                              : 'Not configured'}
                        </span>
                      </dd>
                    </div>

                    <div className="space-y-1">
                      <dt className="text-slate-500 dark:text-slate-400">Callback URL</dt>
                      <dd className="flex items-center justify-between gap-2 rounded border border-slate-200 bg-slate-50 px-2.5 py-1.5 dark:border-[#282832] dark:bg-[#141418]">
                        <span className="truncate font-mono text-[11px] text-[#0057FF] dark:text-zinc-200">
                          {provider.callbackUrl}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopyCallback(provider)}
                          title="Copy callback URL"
                          className="shrink-0 text-slate-400 transition-colors hover:text-slate-700 dark:hover:text-white"
                        >
                          {copiedId === provider.id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                        </button>
                      </dd>
                    </div>

                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-slate-500 dark:text-slate-400">Scopes</dt>
                      <dd className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        {provider.scopes.join(', ')}
                      </dd>
                    </div>
                  </dl>

                  {/* Connectivity test status */}
                  {(probe || provider.lastTestMessage) && (
                    <div className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-[#282832] dark:bg-[#141418]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-slate-800 dark:text-slate-200">
                          {probe ? probe.message : provider.lastTestMessage}
                        </span>
                        {probe && probe.latencyMs > 0 && (
                          <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                            {probe.latencyMs} ms
                          </span>
                        )}
                      </div>
                      {(probe?.checkedAt || provider.lastTestedAt) && (
                        <p className="mt-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          Last checked: {probe ? probe.checkedAt : provider.lastTestedAt}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 pt-3 dark:border-[#282832]">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isTesting}
                      onClick={() => void handleTestConnectivity(provider.id)}
                    >
                      {isTesting ? (
                        <>
                          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          <span>Testing...</span>
                        </>
                      ) : (
                        <>
                          <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Test connectivity</span>
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        setEditingProvider(provider);
                        setDialogOpen(true);
                      }}
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit settings</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Unconfigured organizations quick action */}
      {unconfiguredOrgs.length > 0 && selectedOrgFilter === 'ALL' && (
        <Card>
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle>Organizations without GitHub OAuth</CardTitle>
            <CardDescription>
              Quickly enable GitHub OAuth for remaining organizations.
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-slate-200 p-0 dark:divide-[#282832]">
            {unconfiguredOrgs.map((org) => (
              <div
                key={org.id}
                className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{org.name}</p>
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {org.domain}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingProvider(null);
                    setSelectedOrgFilter('ALL');
                    setDialogOpen(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Configure provider</span>
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <ProviderConfigDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        editingProvider={editingProvider}
        organizations={organizations}
        defaultOrganizationId={
          selectedOrgFilter !== 'ALL' ? selectedOrgFilter : unconfiguredOrgs[0]?.id
        }
      />
    </div>
  );
}
