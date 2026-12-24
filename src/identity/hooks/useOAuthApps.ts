import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { oauthAppsService } from '@/src/identity/services/oauthAppsService';
import type { AddOAuthAppScopesPayload, RegisterOAuthAppPayload } from '@/src/identity/types/iam';

export const OAUTH_APPS_QUERY_KEY = ['oauth-apps'] as const;

export function useOAuthApps() {
  return useQuery({
    queryKey: OAUTH_APPS_QUERY_KEY,
    queryFn: () => oauthAppsService.list(),
    staleTime: 15_000,
  });
}

export function useRegisterOAuthApp() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: RegisterOAuthAppPayload) => oauthAppsService.register(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: OAUTH_APPS_QUERY_KEY });
    },
  });
}

export function useAddOAuthAppScopes() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: AddOAuthAppScopesPayload) => oauthAppsService.addScopes(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: OAUTH_APPS_QUERY_KEY });
    },
  });
}
