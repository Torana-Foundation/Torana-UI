import { useMemo } from 'react';
import { useAuth } from '@/src/auth/context/AuthContext';
import { usePermissions, useRoles } from '@/src/identity/hooks/useRoles';
import { useUsers } from '@/src/identity/hooks/useUsers';

export interface OperatorPermissionsState {
  isLoading: boolean;
  roleNames: string[];
  permissionKeys: Set<string>;
  hasPermission: (key: string) => boolean;
}

/**
 * Resolves the signed-in operator's effective RBAC permissions by matching
 * their email against the directory & roles store. Direct console operator
 * logins not present in the directory default to the Platform Admin role.
 */
export function useOperatorPermissions(): OperatorPermissionsState {
  const { operator } = useAuth();
  const { data: users = [], isLoading: usersLoading } = useUsers();
  const { data: roles = [], isLoading: rolesLoading } = useRoles();
  const { data: permissions = [], isLoading: permsLoading } = usePermissions();

  return useMemo(() => {
    const isLoading = usersLoading || rolesLoading || permsLoading;

    if (!operator) {
      return {
        isLoading,
        roleNames: [],
        permissionKeys: new Set<string>(),
        hasPermission: () => false,
      };
    }

    const matchedUser = users.find(
      (u) => u.email.toLowerCase() === operator.email.trim().toLowerCase()
    );

    const assignedRoles = matchedUser
      ? roles.filter((r) => matchedUser.roleIds.includes(r.id))
      : roles.filter((r) => r.id === 'role-admin' || r.name === 'Platform Admin');

    const permById = new Map(permissions.map((p) => [p.id, p.key]));
    const keys = new Set<string>();

    for (const role of assignedRoles) {
      for (const permId of role.permissionIds) {
        const key = permById.get(permId);
        if (key) keys.add(key);
      }
    }

    // Fallback during initial loading before queries settle for default console admin
    if (!matchedUser && assignedRoles.length === 0 && !isLoading) {
      keys.add('keys:read');
      keys.add('keys:rotate');
    }

    return {
      isLoading,
      roleNames: assignedRoles.map((r) => r.name),
      permissionKeys: keys,
      hasPermission: (key: string) => keys.has(key),
    };
  }, [operator, users, roles, permissions, usersLoading, rolesLoading, permsLoading]);
}
