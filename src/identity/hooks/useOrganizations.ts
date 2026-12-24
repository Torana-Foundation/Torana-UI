import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { organizationsService } from '@/src/identity/services/organizationsService';
import type { CreateOrganizationPayload } from '@/src/identity/types/organization';

const ORGANIZATIONS_QUERY_KEY = ['organizations'] as const;

export function useOrganizations() {
  return useQuery({
    queryKey: ORGANIZATIONS_QUERY_KEY,
    queryFn: () => organizationsService.list(),
    staleTime: 30_000,
  });
}

export function useCreateOrganization() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateOrganizationPayload) => organizationsService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ORGANIZATIONS_QUERY_KEY });
    },
  });
}
