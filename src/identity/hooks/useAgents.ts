import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { agentsService } from '@/src/identity/services/agentsService';
import type { CreateAgentPayload, UpdateAgentPayload } from '@/src/identity/types/iam';

export const AGENTS_QUERY_KEY = ['agents'] as const;

export function useAgents() {
  return useQuery({
    queryKey: AGENTS_QUERY_KEY,
    queryFn: () => agentsService.list(),
    staleTime: 15_000,
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateAgentPayload) => agentsService.create(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AGENTS_QUERY_KEY });
    },
  });
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: UpdateAgentPayload) => agentsService.update(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AGENTS_QUERY_KEY });
    },
  });
}

export function useToggleAgentStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (agentId: string) => agentsService.toggleStatus(agentId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: AGENTS_QUERY_KEY });
    },
  });
}
