import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  KeyRound,
  LogOut,
  Mail,
  Shield,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { PageHeader } from '@/src/shared/components/common/PageHeader';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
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
import { useDashboardOverview } from '@/src/identity/hooks/useDashboard';
import { useOperatorPermissions } from '@/src/identity/hooks/useOperatorPermissions';
import { useOrganizations } from '@/src/identity/hooks/useOrganizations';
import { usePermissions, useRoles } from '@/src/identity/hooks/useRoles';
import { useUsers } from '@/src/identity/hooks/useUsers';
import type { AuthProviderType } from '@/src/auth/types/auth';

const PROVIDER_LABELS: Record<AuthProviderType, string> = {
  torana: 'Torana SSO',
  google: 'Google OAuth 2.0',
  github: 'GitHub OAuth',
  credentials: 'Local Credentials',
};

function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'OP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function UserProfilePage() {
  const navigate = useNavigate();
  const { operator, logout } = useAuth();
  const { data: users = [], isLoading: usersLoading } = useUsers();
  const { data: organizations = [], isLoading: orgsLoading } = useOrganizations();
  const { data: roles = [], isLoading: rolesLoading } = useRoles();
  const { data: permissions = [], isLoading: permsLoading } = usePermissions();
  const { data: dashboard } = useDashboardOverview();
  const {
    isLoading: operatorPermsLoading,
    roleNames,
    permissionKeys,
  } = useOperatorPermissions();

  const directoryUser = useMemo(() => {
    if (!operator) return null;
    const targetEmail = operator.email.trim().toLowerCase();
    return users.find((u) => u.email.trim().toLowerCase() === targetEmail) ?? null;
  }, [operator, users]);

  const assignedOrganizations = useMemo(() => {
    if (!directoryUser) return [];
    return organizations.filter((org) => directoryUser.organizationIds.includes(org.id));
  }, [directoryUser, organizations]);

  const assignedRoles = useMemo(() => {
    if (directoryUser) {
      return roles.filter((r) => directoryUser.roleIds.includes(r.id));
    }
    return roles.filter((r) => roleNames.includes(r.name));
  }, [directoryUser, roles, roleNames]);

  const effectivePermissions = useMemo(() => {
    return permissions.filter((perm) => permissionKeys.has(perm.key));
  }, [permissions, permissionKeys]);

  const userAuthActivity = useMemo(() => {
    if (!operator || !dashboard?.recentAuthActivity) return [];
    const targetEmail = operator.email.trim().toLowerCase();
    return dashboard.recentAuthActivity.filter(
      (event) => event.actorEmail.trim().toLowerCase() === targetEmail
    );
  }, [operator, dashboard]);

  const isLoading = usersLoading || orgsLoading || rolesLoading || permsLoading || operatorPermsLoading;

  const displayName = directoryUser?.name ?? operator?.name ?? 'IAM Operator';
  const displayEmail = directoryUser?.email ?? operator?.email ?? 'operator@torana.io';
  const accountStatus = directoryUser?.status ?? 'ACTIVE';
  const providerLabel = operator ? PROVIDER_LABELS[operator.provider] : 'Session';

  return (
    <div className="space-y-6">
      <PageHeader
        title="User Information"
        description="Signed-in operator identity, organization assignment, roles, and effective access permissions."
        actions={
          <div className="flex items-center gap-2">
            <Button asChild type="button" variant="outline" size="sm">
              <Link to="/identity">
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to Dashboard</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void logout().then(() => navigate('/login', { replace: true }));
              }}
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign out</span>
            </Button>
          </div>
        }
      />

      {/* Profile Header Summary Card */}
      <Card>
        <CardContent className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4 min-w-0">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#BFD1F6] bg-[#E6EFFD] font-display text-lg font-semibold tracking-tight text-[#0057FF] dark:border-[#30303B] dark:bg-[#141418] dark:text-zinc-200">
              {getInitials(displayName)}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="truncate font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
                  {displayName}
                </h2>
                <StatusIndicator status={accountStatus} />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
                <span className="inline-flex items-center gap-1.5 font-mono">
                  <Mail className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {displayEmail}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <KeyRound className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                  {providerLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 border-t border-slate-200 pt-4 text-xs sm:border-t-0 sm:pt-0 dark:border-[#282832]">
            <div>
              <div className="text-slate-500 dark:text-slate-400">Assigned Roles</div>
              <div className="mt-0.5 font-display text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {assignedRoles.length}
              </div>
            </div>
            <div>
              <div className="text-slate-500 dark:text-slate-400">Effective Permissions</div>
              <div className="mt-0.5 font-display text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                {effectivePermissions.length}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Details & Organization Assignment */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <CardTitle>Identity &amp; Session Details</CardTitle>
            </div>
            <CardDescription>
              Core attributes for the currently authenticated console session.
            </CardDescription>
          </CardHeader>

          <CardContent className="p-5">
            {isLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : (
              <dl className="divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">Session / Operator ID</dt>
                  <dd className="font-mono text-slate-900 dark:text-white">
                    {directoryUser?.id ?? operator?.id ?? '—'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">Full Name</dt>
                  <dd className="font-medium text-slate-900 dark:text-white">{displayName}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">Email Address</dt>
                  <dd className="font-mono text-slate-800 dark:text-slate-200">{displayEmail}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">Authentication Provider</dt>
                  <dd className="text-slate-800 dark:text-slate-200">{providerLabel}</dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">Directory Profile</dt>
                  <dd className="font-mono text-slate-700 dark:text-slate-300">
                    {directoryUser ? `${directoryUser.type} user` : 'Console Operator Session'}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3 py-2.5">
                  <dt className="text-slate-500 dark:text-slate-400">Last Login</dt>
                  <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                    {directoryUser?.lastLoginAt ?? 'Active session'}
                  </dd>
                </div>
                {directoryUser?.createdAt && (
                  <div className="flex items-center justify-between gap-3 py-2.5">
                    <dt className="text-slate-500 dark:text-slate-400">Created Date</dt>
                    <dd className="font-mono text-slate-700 tabular-nums dark:text-slate-300">
                      {directoryUser.createdAt}
                    </dd>
                  </div>
                )}
              </dl>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
              <CardTitle>Organization &amp; Role Assignment</CardTitle>
            </div>
            <CardDescription>
              Assigned organization scope and RBAC roles governing console capabilities.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5 p-5">
            {isLoading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : (
              <>
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Organization
                  </div>
                  {assignedOrganizations.length > 0 ? (
                    <dl className="divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                      {assignedOrganizations.map((org) => (
                        <div key={org.id} className="flex items-center justify-between gap-3 py-2">
                          <div>
                            <div className="font-medium text-slate-900 dark:text-white">
                              {org.name}
                            </div>
                            <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                              orgID: {org.orgID} · {org.domain}
                            </div>
                          </div>
                          <StatusIndicator status={org.status} />
                        </div>
                      ))}
                    </dl>
                  ) : (
                    <div className="flex items-center justify-between gap-3 rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs dark:border-[#30303B] dark:bg-[#141418]">
                      <span className="font-medium text-slate-900 dark:text-white">
                        {operator?.organization ?? 'Torana Platform'}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        Console Scope
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-2 border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Assigned Roles
                  </div>
                  {assignedRoles.length === 0 ? (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No roles assigned to this user.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-200 dark:divide-[#282832]">
                      {assignedRoles.map((role) => (
                        <div key={role.id} className="flex items-start justify-between gap-3 py-2.5 text-xs">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                              <Shield className="h-3.5 w-3.5 shrink-0 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
                              <span>{role.name}</span>
                            </div>
                            <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                              {role.description}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[11px] text-slate-500 tabular-nums dark:text-slate-400">
                            {role.permissionIds.length} perms
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Effective Permissions */}
      <Card>
        <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#0057FF] dark:text-zinc-300" aria-hidden="true" />
            <CardTitle>Effective Permissions</CardTitle>
          </div>
          <CardDescription>
            Resolved permissions granted to this operator across all assigned roles.
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="space-y-2 p-5">
              <Skeleton className="h-9 w-full" />
              <Skeleton className="h-9 w-full" />
            </div>
          ) : effectivePermissions.length === 0 ? (
            <div className="px-6 py-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No effective permissions resolved for the current session.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Permission Key</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {effectivePermissions.map((perm) => (
                  <TableRow key={perm.id}>
                    <TableCell className="font-mono text-xs font-medium text-slate-900 dark:text-white">
                      {perm.key}
                    </TableCell>
                    <TableCell className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {perm.name}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-slate-600 dark:text-slate-300">
                      {perm.category}
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                      {perm.description}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Recent Authentication Activity (if available for this email) */}
      {userAuthActivity.length > 0 && (
        <Card>
          <CardHeader className="border-b border-slate-200 pb-4 dark:border-[#282832]">
            <CardTitle>Recent Authentication Activity</CardTitle>
            <CardDescription>
              Recent recorded authentication events matching {displayEmail}.
            </CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Organization</TableHead>
                  <TableHead>Provider</TableHead>
                  <TableHead>Flow</TableHead>
                  <TableHead>Outcome</TableHead>
                  <TableHead>Detail</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {userAuthActivity.map((event) => (
                  <TableRow key={event.id}>
                    <TableCell className="font-mono text-xs text-slate-600 tabular-nums dark:text-slate-300">
                      {event.timestamp}
                    </TableCell>
                    <TableCell className="text-xs">{event.organizationName}</TableCell>
                    <TableCell className="text-xs">{event.provider}</TableCell>
                    <TableCell className="font-mono text-xs">{event.flow}</TableCell>
                    <TableCell>
                      <StatusIndicator status={event.outcome} />
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 dark:text-slate-300">
                      {event.detail}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
