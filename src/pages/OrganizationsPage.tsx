import { useMemo, useState } from 'react';
import { AlertCircle, Building2, Plus, Search } from 'lucide-react';
import { PageHeader } from '@/src/components/common/PageHeader';
import { StatusIndicator } from '@/src/components/common/StatusIndicator';
import { CreateOrganizationDialog } from '@/src/components/organizations/CreateOrganizationDialog';
import { Button } from '@/src/components/ui/button';
import { Card, CardContent } from '@/src/components/ui/card';
import { Input } from '@/src/components/ui/input';
import { Skeleton } from '@/src/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/src/components/ui/table';
import { useOrganizations } from '@/src/hooks/useOrganizations';

export function OrganizationsPage() {
  const { data: organizations, isLoading, isError, error, refetch } = useOrganizations();
  const [searchQuery, setSearchQuery] = useState('');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);

  const filteredOrganizations = useMemo(() => {
    const list = organizations ?? [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (org) =>
        org.name.toLowerCase().includes(q) ||
        org.domain.toLowerCase().includes(q) ||
        org.slug.toLowerCase().includes(q)
    );
  }, [organizations, searchQuery]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Organizations"
        description="Manage tenant directories, verified domains, and access policies."
        actions={
          <Button type="button" size="sm" onClick={() => setCreateDialogOpen(true)}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create organization</span>
          </Button>
        }
      />

      {isError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">Unable to load organizations</p>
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
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or domain..."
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
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-11 w-full" />
              ))}
            </div>
          ) : filteredOrganizations.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-[#21365D] dark:bg-[#0B172E] dark:text-slate-300">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                No organizations found
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {searchQuery.trim()
                  ? 'Try adjusting your search query.'
                  : 'Create your first organization to get started.'}
              </p>
              {!searchQuery.trim() && (
                <Button
                  type="button"
                  size="sm"
                  className="mt-4"
                  onClick={() => setCreateDialogOpen(true)}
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
                  <TableHead>Organization</TableHead>
                  <TableHead>Domain</TableHead>
                  <TableHead>Tier</TableHead>
                  <TableHead className="text-right">Members</TableHead>
                  <TableHead>MFA</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Created</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredOrganizations.map((org) => (
                  <TableRow key={org.id}>
                    <TableCell>
                      <div className="font-medium whitespace-nowrap text-slate-900 dark:text-white">
                        {org.name}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {org.slug}
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs whitespace-nowrap text-slate-700 dark:text-slate-300">
                      {org.domain}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-slate-700 dark:text-slate-200">
                      {org.tier}
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs tabular-nums">
                      {org.memberCount.toLocaleString()}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs text-slate-600 dark:text-slate-300">
                      {org.mfaEnforced ? 'Enforced' : 'Optional'}
                    </TableCell>
                    <TableCell>
                      <StatusIndicator status={org.status} />
                    </TableCell>
                    <TableCell className="text-right font-mono text-xs whitespace-nowrap text-slate-500 tabular-nums dark:text-slate-400">
                      {org.createdAt}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <CreateOrganizationDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
    </div>
  );
}
