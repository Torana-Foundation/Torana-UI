import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { jwksService } from '@/src/identity/services/jwksService';
import type { RotateKeyPayload } from '@/src/identity/types/jwks';

export const JWKS_QUERY_KEYS = {
  all: ['jwks'] as const,
  overview: ['jwks', 'overview'] as const,
  keys: ['jwks', 'keys'] as const,
  document: ['jwks', 'document'] as const,
  history: ['jwks', 'history'] as const,
  oidcDiscovery: ['jwks', 'oidc-discovery'] as const,
};

export function useJwksOverview() {
  return useQuery({
    queryKey: JWKS_QUERY_KEYS.overview,
    queryFn: () => jwksService.getOverview(),
    staleTime: 15_000,
  });
}

export function useSigningKeys() {
  return useQuery({
    queryKey: JWKS_QUERY_KEYS.keys,
    queryFn: () => jwksService.listSigningKeys(),
    staleTime: 15_000,
  });
}

export function useJwksDocument() {
  return useQuery({
    queryKey: JWKS_QUERY_KEYS.document,
    queryFn: () => jwksService.getJwksDocument(),
    staleTime: 15_000,
  });
}

export function useRotationHistory() {
  return useQuery({
    queryKey: JWKS_QUERY_KEYS.history,
    queryFn: () => jwksService.listRotationHistory(),
    staleTime: 15_000,
  });
}

export function useOidcDiscovery() {
  return useQuery({
    queryKey: JWKS_QUERY_KEYS.oidcDiscovery,
    queryFn: () => jwksService.getOidcDiscovery(),
    staleTime: 60_000,
  });
}

export function useRotateSigningKey() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RotateKeyPayload) => jwksService.rotateSigningKey(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: JWKS_QUERY_KEYS.all });
    },
  });
}
