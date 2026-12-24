import { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  Plus,
  Search,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { OrganizationDetailsDrawer } from '@/src/identity/components/organizations/OrganizationDetailsDrawer';
import { UnifiedOrganizationForm } from '@/src/identity/components/organizations/UnifiedOrganizationForm';
import { Button } from '@/src/shared/components/ui/button';
import { Card, CardContent } from '@/src/shared/components/ui/card';
import { Input } from '@/src/shared/components/ui/input';
import { Skeleton } from '@/src/shared/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/shared/components/ui/table';
import { useOrganizations } from '@/src/identity/hooks/useOrganizations';
import { formatExpiryDuration } from '@/src/identity/lib/organizationYaml';
import type { Organization } from '@/src/identity/types/organization';

export function OrganizationsPage() {
  const { data: organizations, isLoading, isError, error, refetch } = useOrganizations();

  const [mode, setMode] = useState<'list' | 'create'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrgId, setSelectedOrgId] = useState<string | null>(null);
  const [recentlyCreatedOrg, setRecentlyCreatedOrg] = useState<Organization | null>(null);

  const selectedOrg = useMemo(
    () => (organizations ?? []).find((org) => org.id === selectedOrgId) ?? null,
    [organizations, selectedOrgId]
  );

  const suggestedOrgID = useMemo(() => {
    const numericIds = (organizations ?? [])
      .map((org) => Number(org.orgID))
      .filter((n) => Number.isFinite(n));
    return numericIds.length > 0 ? Math.max(...numericIds) + 111 : 123;
  }, [organizations]);

  const filteredOrganizations = useMemo(() => {
    const list = organizations ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (org) =>
        String(org.orgID).toLowerCase().includes(q) ||
        org.name.toLowerCase().includes(q) ||
        org.description.toLowerCase().includes(q) ||
        org.domain.toLowerCase().includes(q) ||
        org.roles.some((r) => r.name.toLowerCase().includes(q))
    );
  }, [organizations, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage tenant organizations with unified token, authentication, authorization, role, and principal configurations."
        actions={
          mode === 'create' ? (
            <Button type="button" variant="outline" size="sm" onClick={() => setMode('list')}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to organizations</span>
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setRecentlyCreatedOrg(null);
                setMode('create');
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create organization</span>
            </Button>
          )
        }
      />

      {mode === 'create' ? (
        <UnifiedOrganizationForm
          suggestedOrgID={suggestedOrgID}
          onCancel={() => setMode('list')}
          onCreated={(created) => {
            setRecentlyCreatedOrg(created);
            setMode('list');
          }}
        />
      ) : (
        <>
          {recentlyCreatedOrg && (
            <div
              role="status"
              className="flex flex-col justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-900 sm:flex-row sm:items-center dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span>
                  Created organization{' '}
                  <strong className="font-semibold">{recentlyCreatedOrg.name}</strong> (orgID:{' '}
                  <span className="font-mono">{recentlyCreatedOrg.orgID}</span>) with{' '}
                  {recentlyCreatedOrg.roles.length} roles and{' '}
                  {recentlyCreatedOrg.principals.length} principals.
                </span>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrgId(recentlyCreatedOrg.id)}
                className="h-8 shrink-0 bg-white dark:bg-[#141418]"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Inspect config</span>
              </Button>
            </div>
          )}

          {isError && (
            <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
              <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium text-rose-900 dark:text-rose-200">
                      Unable to load organizations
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

          {/* Search bar */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full max-w-sm">
              <Search
                className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by orgID, name, description, or role..."
                aria-label="Search organizations"
                className="pl-9 text-xs"
              />
            </div>
            {!isLoading && organizations && (
              <div className="text-xs text-slate-500 tabular-nums dark:text-slate-300">
                {filteredOrganizations.length} of {organizations.length} organizations
              </div>
            )}
          </div>

          {/* Organizations table */}
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              {isLoading ? (
                <div className="space-y-3 p-5">
                  {Array.from({ length: 4 }).map((_, idx) => (
                    <Skeleton key={idx} className="h-14 w-full" />
                  ))}
                </div>
              ) : filteredOrganizations.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
                  <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
                    <Building2 className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                    No organizations found
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {searchQuery.trim()
                      ? 'Try adjusting your search query.'
                      : 'Create your first organization using the unified configuration form.'}
                  </p>
                  {!searchQuery.trim() && (
                    <Button
                      type="button"
                      size="sm"
                      className="mt-4"
                      onClick={() => setMode('create')}
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Create organization</span>
                    </Button>
                  )}
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Org ID</TableHead>
                      <TableHead>Organization</TableHead>
                      <TableHead>Token Config</TableHead>
                      <TableHead>Authentication</TableHead>
                      <TableHead>Authorization</TableHead>
                      <TableHead>Roles &amp; Principals</TableHead>
                      <TableHead className="text-right">Details</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredOrganizations.map((org) => (
                      <TableRow
                        key={org.id}
                        className="cursor-pointer"
                        onClick={() => setSelectedOrgId(org.id)}
                      >
                        <TableCell className="font-mono text-xs font-semibold whitespace-nowrap text-[#0057FF] tabular-nums dark:text-zinc-200">
                          {org.orgID}
                        </TableCell>
                        <TableCell className="max-w-xs">
                          <div className="font-medium whitespace-nowrap text-slate-900 dark:text-white">
                            {org.name}
                          </div>
                          <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {org.description || org.domain}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="font-mono text-xs text-slate-900 dark:text-slate-200">
                            {org.tokenType.type} &middot; {org.tokenType.algorithm}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                            {formatExpiryDuration(org.tokenType.expiry)}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="font-mono text-xs text-slate-900 dark:text-slate-200">
                            {org.authentication.type}
                          </div>
                          <div className="mt-0.5">
                            <StatusIndicator
                              status={org.authentication.enabled ? 'ACTIVE' : 'DISABLED'}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="font-mono text-xs text-slate-900 dark:text-slate-200">
                            {org.authorization.mode} &middot; {org.authorization.responseType}
                          </div>
                          <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {org.authorization.authZProviders.map((p) => p.type).join(', ')}
                          </div>
                        </TableCell>
                        <TableCell className="whitespace-nowrap">
                          <div className="text-xs text-slate-700 tabular-nums dark:text-slate-200">
                            {org.roles.length} {org.roles.length === 1 ? 'role' : 'roles'} &middot;{' '}
                            {org.principals.length}{' '}
                            {org.principals.length === 1 ? 'principal' : 'principals'}
                          </div>
                          <div className="truncate font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {org.roles.map((r) => r.name).join(', ') || 'No roles'}
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedOrgId(org.id);
                            }}
                            className="h-8 px-2.5 text-xs whitespace-nowrap"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Inspect</span>
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <OrganizationDetailsDrawer
        organization={selectedOrg}
        onClose={() => setSelectedOrgId(null)}
      />
    </div>
  );
}
