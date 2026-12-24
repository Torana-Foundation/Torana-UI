import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { forgeService } from '@/src/forge/services/forgeService';
import type { CreateForgeProjectPayload, UpdateForgeProjectPayload } from '@/src/forge/types/forge';

export const FORGE_PROJECTS_QUERY_KEY = ['forge', 'projects'] as const;

export function useForgeProjects() {
  return useQuery({
    queryKey: FORGE_PROJECTS_QUERY_KEY,
    queryFn: () => forgeService.listProjects(),
    staleTime: 15_000,
  });
}

export function useCreateForgeProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateForgeProjectPayload) => forgeService.createProject(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: FORGE_PROJECTS_QUERY_KEY });
    },
  });
}

export function useUpdateForgeProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateForgeProjectPayload) => forgeService.updateProject(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: FORGE_PROJECTS_QUERY_KEY });
    },
  });
}

export function useDeleteForgeProject() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (projectId: string) => forgeService.deleteProject(projectId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: FORGE_PROJECTS_QUERY_KEY });
    },
  });
}
