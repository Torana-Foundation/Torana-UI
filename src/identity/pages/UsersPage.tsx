import { useMemo, useState } from 'react';
import { AlertCircle, Eye, Pencil, Plus, Power, Search, Users } from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { UserDetailsDrawer } from '@/src/identity/components/users/UserDetailsDrawer';
import { UserFormDialog } from '@/src/identity/components/users/UserFormDialog';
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
import { useRoles } from '@/src/identity/hooks/useRoles';
import { useToggleUserStatus, useUsers } from '@/src/identity/hooks/useUsers';
import type { IamUser, UserStatus } from '@/src/identity/types/iam';
import { cn } from '@/src/shared/lib/utils';

const STATUS_FILTERS: Array<{ value: 'ALL' | UserStatus; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'INACTIVE', label: 'Inactive' },
];

export function UsersPage() {
  const { data: users, isLoading, isError, error, refetch } = useUsers();
  const { data: organizations = [] } = useOrganizations();
  const { data: roles = [] } = useRoles();
  const toggleStatusMutation = useToggleUserStatus();

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | UserStatus>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<IamUser | null>(null);
  const [inspectingUserId, setInspectingUserId] = useState<string | null>(null);

  const inspectingUser = useMemo(
    () => users?.find((u) => u.id === inspectingUserId) ?? null,
    [users, inspectingUserId]
  );

  const filteredUsers = useMemo(() => {
    const list = users ?? [];
    const q = searchQuery.trim().toLowerCase();
    return list.filter((user) => {
      if (statusFilter !== 'ALL' && user.status !== statusFilter) return false;
      if (!q) return true;
      return user.name.toLowerCase().includes(q) || user.email.toLowerCase().includes(q);
    });
  }, [users, searchQuery, statusFilter]);

  const orgNameMap = useMemo(
    () => new Map(organizations.map((o) => [o.id, o.name])),
    [organizations]
  );

  const roleNameMap = useMemo(() => new Map(roles.map((r) => [r.id, r.name])), [roles]);

  const openCreateDialog = () => {
    setEditingUser(null);
    setFormOpen(true);
  };

  const openEditDialog = (user: IamUser) => {
    setEditingUser(user);
    setFormOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Management"
        description="Create local users, activate or deactivate accounts, and assign an organization and roles."
        actions={
          <Button type="button" size="sm" onClick={openCreateDialog}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create user</span>
          </Button>
        }
      />

      {isError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">Unable to load users</p>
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

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden="true" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name or email..."
            aria-label="Search users"
            className="pl-9 text-xs"
          />
        </div>

        <div
          role="group"
          aria-label="Filter user status"
          className="inline-flex w-fit rounded-md border border-[#C2CFE3] bg-[#E5ECF6] p-0.5 dark:border-[#30303B] dark:bg-[#18181D]"
        >
          {STATUS_FILTERS.map((item) => (
            <button
              key={item.value}
              type="button"
              onClick={() => setStatusFilter(item.value)}
              className={cn(
                'rounded px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors',
                statusFilter === item.value
                  ? 'bg-[#0057FF] text-white dark:bg-white dark:text-zinc-950'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-3 p-5">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12 w-full" />
              ))}
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-500 dark:border-[#30303B] dark:bg-[#141418] dark:text-slate-300">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <p className="mt-3 text-sm font-medium text-slate-900 dark:text-white">
                No users match your filter
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Adjust your search or create a new local user.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>User</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Roles</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredUsers.map((user) => {
                  const orgNames = user.organizationIds
                    .map((id) => orgNameMap.get(id))
                    .filter(Boolean);
                  const roleNames = user.roleIds
                    .map((id) => roleNameMap.get(id))
                    .filter(Boolean);

                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="font-medium whitespace-nowrap text-slate-900 dark:text-white">
                          {user.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                          {user.email}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                        {user.type}
                      </TableCell>
                      <TableCell className="max-w-[220px] truncate text-xs text-slate-700 dark:text-slate-200">
                        {orgNames.length > 0 ? orgNames.join(', ') : 'Unassigned'}
                      </TableCell>
                      <TableCell className="max-w-[200px] truncate text-xs text-slate-700 dark:text-slate-200">
                        {roleNames.length > 0 ? roleNames.join(', ') : 'No roles'}
                      </TableCell>
                      <TableCell>
                        <StatusIndicator status={user.status} />
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="inline-flex items-center justify-end gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => setInspectingUserId(user.id)}
                            title="View user details"
                            className="h-8 px-2 text-xs"
                          >
                            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>View</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => openEditDialog(user)}
                            title="Edit user assignments"
                            className="h-8 px-2 text-xs"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={toggleStatusMutation.isPending}
                            onClick={() => void toggleStatusMutation.mutateAsync(user.id)}
                            title={user.status === 'ACTIVE' ? 'Deactivate user' : 'Activate user'}
                            className="h-8 px-2 text-xs"
                          >
                            <Power className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{user.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}</span>
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <UserFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        editingUser={editingUser}
        organizations={organizations}
        roles={roles}
      />

      <UserDetailsDrawer
        user={inspectingUser}
        onClose={() => setInspectingUserId(null)}
        organizations={organizations}
        roles={roles}
        onEdit={openEditDialog}
        onToggleStatus={(id) => void toggleStatusMutation.mutateAsync(id)}
        togglingStatus={toggleStatusMutation.isPending}
      />
    </div>
  );
}
