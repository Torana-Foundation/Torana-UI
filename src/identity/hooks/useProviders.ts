import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { providersService } from '@/src/identity/services/providersService';
import type { SaveProviderConfigPayload } from '@/src/identity/types/iam';

export const PROVIDERS_QUERY_KEY = ['providers'] as const;

export function useProviders() {
  return useQuery({
    queryKey: PROVIDERS_QUERY_KEY,
    queryFn: () => providersService.list(),
    staleTime: 15_000,
  });
}

export function useSaveProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: SaveProviderConfigPayload) => providersService.save(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROVIDERS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}

export function useTestProviderConnectivity() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (providerId: string) => providersService.testConnectivity(providerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: PROVIDERS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });
}
