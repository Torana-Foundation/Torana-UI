import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  KeyRound,
  Loader2,
  Pencil,
  Plus,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { PermissionFormDialog } from '@/src/identity/components/roles/PermissionFormDialog';
import { RoleFormDialog } from '@/src/identity/components/roles/RoleFormDialog';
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
import {
  useAssignUserRoles,
  useEffectivePermissions,
  usePermissions,
  useRoles,
  useSaveRole,
} from '@/src/identity/hooks/useRoles';
import { useUsers } from '@/src/identity/hooks/useUsers';
import { cn } from '@/src/shared/lib/utils';
import type { Permission, Role } from '@/src/identity/types/iam';

export function RolesPage() {
  const { data: roles = [], isLoading: rolesLoading, isError: rolesError, error: rolesErrObj, refetch } = useRoles();
  const { data: permissions = [], isLoading: permsLoading } = usePermissions();
  const { data: users = [] } = useUsers();

  const saveRoleMutation = useSaveRole();
  const assignRolesMutation = useAssignUserRoles();

  const [selectedRoleId, setSelectedRoleId] = useState<string | null>(null);
  const [draftPermissionIds, setDraftPermissionIds] = useState<string[]>([]);
  const [mappingSavedMessage, setMappingSavedMessage] = useState<string | null>(null);

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [draftUserRoleIds, setDraftUserRoleIds] = useState<string[]>([]);
  const [userRolesSavedMessage, setUserRolesSavedMessage] = useState<string | null>(null);

  const [roleDialogOpen, setRoleDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [permDialogOpen, setPermDialogOpen] = useState(false);

  // Select first role automatically
  useEffect(() => {
    if (!selectedRoleId && roles.length > 0) {
      setSelectedRoleId(roles[0].id);
    }
  }, [roles, selectedRoleId]);

  const selectedRole = useMemo(
    () => roles.find((r) => r.id === selectedRoleId) ?? null,
    [roles, selectedRoleId]
  );

  // Sync permission checklist draft whenever selected role or its permissions change
  useEffect(() => {
    if (selectedRole) {
      setDraftPermissionIds(selectedRole.permissionIds);
      setMappingSavedMessage(null);
    }
  }, [selectedRole]);

  // Select first user automatically for the effective permissions inspector
  useEffect(() => {
    if (!selectedUserId && users.length > 0) {
      setSelectedUserId(users[0].id);
    }
  }, [users, selectedUserId]);

  const selectedUser = useMemo(
    () => users.find((u) => u.id === selectedUserId) ?? null,
    [users, selectedUserId]
  );

  useEffect(() => {
    if (selectedUser) {
      setDraftUserRoleIds(selectedUser.roleIds);
      setUserRolesSavedMessage(null);
    }
  }, [selectedUser]);

  const { data: effectivePermissions = [], isLoading: effectiveLoading } =
    useEffectivePermissions(selectedUserId);

  const groupedPermissions = useMemo(() => {
    const groups = new Map<string, Permission[]>();
    for (const perm of permissions) {
      const list = groups.get(perm.category) ?? [];
      list.push(perm);
      groups.set(perm.category, list);
    }
    return Array.from(groups.entries());
  }, [permissions]);

  const isRoleMappingDirty = useMemo(() => {
    if (!selectedRole) return false;
    if (draftPermissionIds.length !== selectedRole.permissionIds.length) return true;
    const existing = new Set(selectedRole.permissionIds);
    return draftPermissionIds.some((id) => !existing.has(id));
  }, [selectedRole, draftPermissionIds]);

  const isUserRolesDirty = useMemo(() => {
    if (!selectedUser) return false;
    if (draftUserRoleIds.length !== selectedUser.roleIds.length) return true;
    const existing = new Set(selectedUser.roleIds);
    return draftUserRoleIds.some((id) => !existing.has(id));
  }, [selectedUser, draftUserRoleIds]);

  const toggleDraftPermission = (permId: string) => {
    setMappingSavedMessage(null);
    setDraftPermissionIds((prev) =>
      prev.includes(permId) ? prev.filter((id) => id !== permId) : [...prev, permId]
    );
  };

  const toggleDraftUserRole = (roleId: string) => {
    setUserRolesSavedMessage(null);
    setDraftUserRoleIds((prev) =>
      prev.includes(roleId) ? prev.filter((id) => id !== roleId) : [...prev, roleId]
    );
  };

  const handleSavePermissionMapping = async () => {
    if (!selectedRole) return;
    await saveRoleMutation.mutateAsync({
      id: selectedRole.id,
      name: selectedRole.name,
      description: selectedRole.description,
      permissionIds: draftPermissionIds,
    });
    setMappingSavedMessage('Permission mapping saved.');
  };

  const handleSaveUserRoles = async () => {
    if (!selectedUser) return;
    await assignRolesMutation.mutateAsync({
      userId: selectedUser.id,
      roleIds: draftUserRoleIds,
    });
    setUserRolesSavedMessage('User roles updated.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        description="Create roles, define granular permissions, map permissions to roles, and inspect user effective access."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setPermDialogOpen(true)}>
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>Define permission</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => {
                setEditingRole(null);
                setRoleDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Create role</span>
            </Button>
          </div>
        }
      />

      {rolesError && (
        <Card className="border-rose-200 bg-rose-50 dark:border-rose-900/70 dark:bg-rose-950/40">
          <CardContent className="flex flex-col items-start justify-between gap-4 p-5 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium text-rose-900 dark:text-rose-200">
                  Unable to load RBAC configuration
                </p>
                <p className="text-xs text-rose-700 dark:text-rose-300">
                  {rolesErrObj instanceof Error ? rolesErrObj.message : 'Unexpected API error'}
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={() => void refetch()}>
              Retry
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Section 1: Roles & Permission Mapping */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle>RBAC Roles</CardTitle>
            <CardDescription>Select a role to view or update its mapped permissions.</CardDescription>
          </CardHeader>
          <CardContent className="p-3">
            {rolesLoading ? (
              <div className="space-y-2 p-2">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <Skeleton key={idx} className="h-14 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-1.5">
                {roles.map((role) => {
                  const isSelected = role.id === selectedRoleId;
                  return (
                    <div
                      key={role.id}
                      className={cn(
                        'flex items-start justify-between gap-3 rounded-lg border px-3.5 py-3 transition-colors',
                        isSelected
                          ? 'border-[#0057FF] bg-blue-50/70 dark:border-zinc-400 dark:bg-[#202027]'
                          : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:hover:border-[#424250]'
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedRoleId(role.id)}
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex items-center gap-2">
                          <ShieldCheck
                            className={cn(
                              'h-4 w-4 shrink-0',
                              isSelected
                                ? 'text-[#0057FF] dark:text-zinc-300'
                                : 'text-slate-400'
                            )}
                            aria-hidden="true"
                          />
                          <span className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                            {role.name}
                          </span>
                        </div>
                        <p className="mt-1 line-clamp-2 text-xs text-slate-600 dark:text-slate-400">
                          {role.description}
                        </p>
                        <p className="mt-1.5 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-300">
                          {role.permissionIds.length} permissions mapped
                        </p>
                      </button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingRole(role);
                          setRoleDialogOpen(true);
                        }}
                        title={`Edit ${role.name}`}
                        className="h-8 shrink-0 px-2 text-xs"
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Edit</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
            <div>
              <CardTitle>
                {selectedRole ? `Permissions for ${selectedRole.name}` : 'Permission Mapping'}
              </CardTitle>
              <CardDescription>
                Toggle permissions granted by the selected role and save changes.
              </CardDescription>
            </div>
            {selectedRole && (
              <div className="flex items-center gap-2">
                {mappingSavedMessage && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {mappingSavedMessage}
                  </span>
                )}
                <Button
                  type="button"
                  size="sm"
                  disabled={!isRoleMappingDirty || saveRoleMutation.isPending}
                  onClick={() => void handleSavePermissionMapping()}
                >
                  {saveRoleMutation.isPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save mapping</span>
                  )}
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="p-5">
            {permsLoading || !selectedRole ? (
              <div className="space-y-3">
                <Skeleton className="h-20 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : (
              <div className="space-y-5">
                {groupedPermissions.map(([category, perms]) => (
                  <div key={category} className="space-y-2">
                    <h4 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                      {category}
                    </h4>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {perms.map((perm) => {
                        const checked = draftPermissionIds.includes(perm.id);
                        return (
                          <label
                            key={perm.id}
                            className={cn(
                              'flex cursor-pointer items-start gap-2.5 rounded-md border p-2.5 transition-colors',
                              checked
                                ? 'border-[#0057FF]/60 bg-blue-50/70 dark:border-zinc-500 dark:bg-[#202027]'
                                : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:hover:border-[#424250]'
                            )}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleDraftPermission(perm.id)}
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 rounded accent-[#0057FF] dark:accent-zinc-200"
                            />
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-slate-900 dark:text-white">
                                {perm.name}
                              </div>
                              <div className="font-mono text-[11px] text-[#0057FF] dark:text-zinc-200">
                                {perm.key}
                              </div>
                              <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                {perm.description}
                              </div>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Section 2: Assign Roles to User & Effective Permissions */}
      <Card>
        <CardHeader className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-center sm:justify-between dark:border-[#282832]">
          <div>
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <span>User Role Assignment &amp; Effective Permissions</span>
            </CardTitle>
            <CardDescription>
              Assign RBAC roles to a user and inspect their resulting effective permissions.
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="rbac-user-select" className="text-xs text-slate-600 dark:text-slate-300">
              Target user:
            </label>
            <select
              id="rbac-user-select"
              value={selectedUserId ?? ''}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="h-9 rounded-md border border-slate-300 bg-white px-3 text-xs text-slate-900 focus:border-[#0057FF] focus:outline-none dark:border-[#30303B] dark:bg-[#141418] dark:text-white"
            >
              {users.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name} ({user.email})
                </option>
              ))}
            </select>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-12">
          {/* Assign roles checklist */}
          <div className="space-y-3 lg:col-span-5">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                Assigned Roles
              </h4>
              <div className="flex items-center gap-2">
                {userRolesSavedMessage && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    {userRolesSavedMessage}
                  </span>
                )}
                <Button
                  type="button"
                  size="sm"
                  disabled={!selectedUser || !isUserRolesDirty || assignRolesMutation.isPending}
                  onClick={() => void handleSaveUserRoles()}
                >
                  {assignRolesMutation.isPending ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save user roles</span>
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              {roles.map((role) => {
                const assigned = draftUserRoleIds.includes(role.id);
                return (
                  <label
                    key={role.id}
                    className={cn(
                      'flex cursor-pointer items-start justify-between gap-3 rounded-md border p-3 transition-colors',
                      assigned
                        ? 'border-[#0057FF]/60 bg-blue-50/70 dark:border-zinc-500 dark:bg-[#202027]'
                        : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 dark:border-[#282832] dark:bg-[#141418] dark:hover:border-[#424250]'
                    )}
                  >
                    <span className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={assigned}
                        onChange={() => toggleDraftUserRole(role.id)}
                        className="mt-0.5 h-3.5 w-3.5 rounded accent-[#0057FF] dark:accent-zinc-200"
                      />
                      <span>
                        <span className="block text-xs font-medium text-slate-900 dark:text-white">
                          {role.name}
                        </span>
                        <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                          {role.description}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                      {role.permissionIds.length} perms
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Effective permissions table */}
          <div className="space-y-3 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold tracking-wide text-slate-600 uppercase dark:text-slate-300">
                Effective Permissions ({effectivePermissions.length})
              </h4>
              {selectedUser && (
                <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                  {selectedUser.email}
                </span>
              )}
            </div>

            {effectiveLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : effectivePermissions.length === 0 ? (
              <div className="rounded-md border border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-500 dark:border-[#282832] dark:bg-[#141418] dark:text-slate-400">
                This user currently has no effective permissions. Assign one or more roles on the left.
              </div>
            ) : (
              <div className="overflow-hidden rounded-md border border-slate-200 dark:border-[#282832]">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Permission Key</TableHead>
                      <TableHead>Capability</TableHead>
                      <TableHead>Granted By</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {effectivePermissions.map((entry) => (
                      <TableRow key={entry.permission.id}>
                        <TableCell className="font-mono text-xs text-[#0057FF] dark:text-zinc-200">
                          {entry.permission.key}
                        </TableCell>
                        <TableCell className="text-xs text-slate-700 dark:text-slate-200">
                          {entry.permission.name}
                        </TableCell>
                        <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                          {entry.grantedByRoles.map((r) => r.name).join(', ')}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <RoleFormDialog
        open={roleDialogOpen}
        onOpenChange={setRoleDialogOpen}
        editingRole={editingRole}
        permissions={permissions}
        onSaved={(saved) => setSelectedRoleId(saved.id)}
      />

      <PermissionFormDialog
        open={permDialogOpen}
        onOpenChange={setPermDialogOpen}
        roles={roles}
        onSaved={(roleId) => {
          if (roleId) setSelectedRoleId(roleId);
        }}
      />
    </div>
  );
}
