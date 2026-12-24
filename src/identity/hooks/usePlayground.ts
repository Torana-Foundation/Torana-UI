import { useMutation, useQueryClient } from '@tanstack/react-query';
import { playgroundService } from '@/src/identity/services/playgroundService';

export function usePlaygroundActions() {
  const queryClient = useQueryClient();

  const localLoginMutation = useMutation({
    mutationFn: (params: { organizationId: string; email: string; password: string }) =>
      playgroundService.testLocalLogin(params),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const initiateGithubMutation = useMutation({
    mutationFn: (params: { organizationId: string; redirectUri: string }) =>
      playgroundService.initiateGithubOAuth(params),
  });

  const githubCallbackMutation = useMutation({
    mutationFn: (params: {
      organizationId: string;
      code: string;
      state: string;
      githubEmail?: string;
    }) => playgroundService.handleGithubCallback(params),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const protectedApiMutation = useMutation({
    mutationFn: (params: { token: string | null; endpoint: string; requiredPermission: string }) =>
      playgroundService.callProtectedApi(params),
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  return {
    localLoginMutation,
    initiateGithubMutation,
    githubCallbackMutation,
    protectedApiMutation,
  };
}
