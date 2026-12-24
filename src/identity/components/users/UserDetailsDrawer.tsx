import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Pencil, Power, X } from 'lucide-react';
import { StatusIndicator } from '@/src/shared/components/common/StatusIndicator';
import { Button } from '@/src/shared/components/ui/button';
import { useEffectivePermissions } from '@/src/identity/hooks/useRoles';
import type { IamUser, Role } from '@/src/identity/types/iam';
import type { Organization } from '@/src/identity/types/organization';

interface UserDetailsDrawerProps {
  user: IamUser | null;
  onClose: () => void;
  organizations: Organization[];
  roles: Role[];
  onEdit: (user: IamUser) => void;
  onToggleStatus: (userId: string) => void;
  togglingStatus: boolean;
}

export function UserDetailsDrawer({
  user,
  onClose,
  organizations,
  roles,
  onEdit,
  onToggleStatus,
  togglingStatus,
}: UserDetailsDrawerProps) {
  const { data: effectivePermissions } = useEffectivePermissions(user?.id ?? null);

  const userOrgs = user ? organizations.filter((o) => user.organizationIds.includes(o.id)) : [];
  const userRoles = user ? roles.filter((r) => user.roleIds.includes(r.id)) : [];

  return (
    <DialogPrimitive.Root open={Boolean(user)} onOpenChange={(open) => !open && onClose()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/45 backdrop-blur-[1px] dark:bg-black/60" />
        <DialogPrimitive.Content className="fixed inset-y-0 right-0 z-50 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white text-slate-900 shadow-2xl focus:outline-none dark:border-[#30303B] dark:bg-[#18181D] dark:text-white">
          {user && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5 dark:border-[#282832]">
                <div className="min-w-0">
                  <DialogPrimitive.Title className="truncate font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {user.name}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="mt-0.5 truncate font-mono text-xs text-slate-500 dark:text-slate-300">
                    {user.email}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close user details"
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-[#24242C] dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </DialogPrimitive.Close>
              </div>

              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5">
                {/* Quick Actions */}
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      onClose();
                      onEdit(user);
                    }}
                  >
                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit assignments</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={togglingStatus}
                    onClick={() => onToggleStatus(user.id)}
                  >
                    <Power className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{user.status === 'ACTIVE' ? 'Deactivate user' : 'Activate user'}</span>
                  </Button>
                </div>

                {/* Identity Metadata */}
                <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Identity details
                  </h3>
                  <dl className="mt-2 divide-y divide-slate-200 text-xs dark:divide-[#282832]">
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">User ID</dt>
                      <dd className="font-mono text-slate-900 dark:text-white">{user.id}</dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                      <dd>
                        <StatusIndicator status={user.status} />
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Identity type</dt>
                      <dd className="font-mono text-slate-700 dark:text-slate-200">{user.type}</dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Last login</dt>
                      <dd className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        {user.lastLoginAt ?? 'Never'}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between py-2.5">
                      <dt className="text-slate-500 dark:text-slate-400">Created</dt>
                      <dd className="font-mono text-slate-600 tabular-nums dark:text-slate-300">
                        {user.createdAt}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Assigned Organization */}
                <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Organization
                  </h3>
                  {userOrgs.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      No organization assigned.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50 dark:divide-[#282832] dark:border-[#30303B] dark:bg-[#141418]">
                      {userOrgs.map((org) => (
                        <li key={org.id} className="flex items-center justify-between px-3 py-2 text-xs">
                          <span className="font-medium text-slate-900 dark:text-white">
                            {org.name}
                          </span>
                          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                            {org.domain}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Assigned Roles */}
                <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Assigned roles ({userRoles.length})
                  </h3>
                  {userRoles.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      No roles assigned.
                    </p>
                  ) : (
                    <ul className="mt-2 space-y-2">
                      {userRoles.map((role) => (
                        <li
                          key={role.id}
                          className="rounded-md border border-slate-200 bg-slate-50 px-3 py-2 dark:border-[#30303B] dark:bg-[#141418]"
                        >
                          <div className="text-xs font-medium text-slate-900 dark:text-white">
                            {role.name}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            {role.description}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {/* Effective Permissions */}
                <div className="border-t border-slate-200 pt-4 dark:border-[#282832]">
                  <h3 className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Effective permissions ({effectivePermissions?.length ?? 0})
                  </h3>
                  {!effectivePermissions || effectivePermissions.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      No effective permissions.
                    </p>
                  ) : (
                    <ul className="mt-2 divide-y divide-slate-200 rounded-md border border-slate-200 bg-slate-50 dark:divide-[#282832] dark:border-[#30303B] dark:bg-[#141418]">
                      {effectivePermissions.map((entry) => (
                        <li key={entry.permission.id} className="px-3 py-2">
                          <div className="font-mono text-xs text-[#0057FF] dark:text-zinc-200">
                            {entry.permission.key}
                          </div>
                          <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                            Granted by {entry.grantedByRoles.map((r) => r.name).join(', ')}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
