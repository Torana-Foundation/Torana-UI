import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { rolesService } from '@/src/identity/services/rolesService';
import { USERS_QUERY_KEY } from '@/src/identity/hooks/useUsers';
import type { CreatePermissionPayload, SaveRolePayload } from '@/src/identity/types/iam';

export const ROLES_QUERY_KEY = ['roles'] as const;
export const PERMISSIONS_QUERY_KEY = ['permissions'] as const;

export function useRoles() {
  return useQuery({
    queryKey: ROLES_QUERY_KEY,
    queryFn: () => rolesService.listRoles(),
    staleTime: 15_000,
  });
}

export function usePermissions() {
  return useQuery({
    queryKey: PERMISSIONS_QUERY_KEY,
    queryFn: () => rolesService.listPermissions(),
    staleTime: 15_000,
  });
}

export function useSaveRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SaveRolePayload) => rolesService.saveRole(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ROLES_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['effective-permissions'] });
    },
  });
}

export function useCreatePermission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreatePermissionPayload) => rolesService.createPermission(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PERMISSIONS_QUERY_KEY });
    },
  });
}

export function useAssignUserRoles() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, roleIds }: { userId: string; roleIds: string[] }) =>
      rolesService.assignUserRoles(userId, roleIds),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: USERS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['effective-permissions'] });
    },
  });
}

export function useEffectivePermissions(userId: string | null) {
  return useQuery({
    queryKey: ['effective-permissions', userId],
    queryFn: () => (userId ? rolesService.getEffectivePermissions(userId) : Promise.resolve([])),
    enabled: Boolean(userId),
  });
}
